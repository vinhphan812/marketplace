const { VOUCHER, VOUCHER_CLAIM } = require("../models");
const mongoose = require("mongoose");
const cleanCode = (value) => typeof value === "string" ? value.trim().toUpperCase() : "";
function validate(input, creating = false, existingType = "FIXED") {
  const fields = ["code", "title", "discountType", "discountValue", "startsAt", "endsAt"];
  if (creating && fields.some((key) => input[key] === undefined)) throw new Error("VOUCHER_FIELDS_REQUIRED");
  if (input.code !== undefined && (!cleanCode(input.code) || cleanCode(input.code).length > 64)) throw new Error("VOUCHER_CODE_INVALID");
  if (input.title !== undefined && (typeof input.title !== "string" || !input.title.trim() || input.title.length > 120)) throw new Error("VOUCHER_TITLE_INVALID");
  if (input.discountType !== undefined && !["FIXED", "PERCENTAGE"].includes(input.discountType)) throw new Error("VOUCHER_DISCOUNT_TYPE_INVALID");
  if (input.discountValue !== undefined && (!Number.isFinite(input.discountValue) || input.discountValue <= 0 || ((input.discountType || existingType) === "PERCENTAGE" && input.discountValue > 100))) throw new Error("VOUCHER_DISCOUNT_VALUE_INVALID");
  for (const field of ["minimumOrder", "maximumDiscount", "globalQuota", "perUserQuota"]) {
    if (input[field] !== undefined && input[field] !== null && (!Number.isSafeInteger(input[field]) || input[field] < (field === "perUserQuota" || field === "globalQuota" ? 1 : 0))) throw new Error("VOUCHER_LIMIT_INVALID");
  }
  const startsAt = input.startsAt === undefined ? null : new Date(input.startsAt);
  const endsAt = input.endsAt === undefined ? null : new Date(input.endsAt);
  if ((startsAt && Number.isNaN(+startsAt)) || (endsAt && Number.isNaN(+endsAt))) throw new Error("VOUCHER_DATES_INVALID");
  if (startsAt && endsAt && startsAt >= endsAt) throw new Error("VOUCHER_DATES_INVALID");
}
async function create(input) {
  validate(input, true);
  const data = { ...input, code: cleanCode(input.code) };
  try { return await VOUCHER.create(data); } catch (error) { if (error.code === 11000) throw new Error("VOUCHER_CODE_EXISTS"); throw error; }
}
async function update(id, input) {
  const voucher = await VOUCHER.findById(id);
  if (!voucher) throw new Error("VOUCHER_NOT_FOUND");
  validate(input, false, voucher.discountType);
  if (await VOUCHER_CLAIM.exists({ voucher: id })) throw new Error("VOUCHER_ALREADY_CLAIMED");
  const data = { ...input };
  delete data.active;
  if (data.code !== undefined) data.code = cleanCode(data.code);
  const discountType = data.discountType || voucher.discountType;
  const discountValue = data.discountValue === undefined ? voucher.discountValue : data.discountValue;
  if (discountValue <= 0 || (discountType === "PERCENTAGE" && discountValue > 100)) throw new Error("VOUCHER_DISCOUNT_VALUE_INVALID");
  const startsAt = data.startsAt === undefined ? voucher.startsAt : new Date(data.startsAt);
  const endsAt = data.endsAt === undefined ? voucher.endsAt : new Date(data.endsAt);
  if (!(startsAt < endsAt)) throw new Error("VOUCHER_DATES_INVALID");
  Object.assign(voucher, data);
  try { return await voucher.save(); } catch (error) { if (error.code === 11000) throw new Error("VOUCHER_CODE_EXISTS"); throw error; }
}
async function deactivate(id) {
  const voucher = await VOUCHER.findByIdAndUpdate(id, { $set: { active: false } }, { new: true });
  if (!voucher) throw new Error("VOUCHER_NOT_FOUND");
  return voucher;
}
async function listPublic(userId) {
  const now = new Date();
  const vouchers = await VOUCHER.find({ active: true, startsAt: { $lte: now }, endsAt: { $gt: now }, $or: [{ globalQuota: null }, { $expr: { $lt: ["$claimedCount", "$globalQuota"] } }] }).sort({ endsAt: 1 });
  const claims = await VOUCHER_CLAIM.find({ user: userId }).select("voucher").lean();
  const claimed = new Set(claims.map((item) => String(item.voucher)));
  return vouchers.map((item) => ({ ...item.toObject(), claimed: claimed.has(String(item._id)) }));
}
async function claim(id, userId) {
  if (!mongoose.isValidObjectId(id) || !mongoose.isValidObjectId(userId)) throw new Error("VOUCHER_NOT_FOUND");
  const now = new Date();
  const voucher = await VOUCHER.findOne({ _id: id, active: true, startsAt: { $lte: now }, endsAt: { $gt: now }, $or: [{ globalQuota: null }, { $expr: { $lt: ["$claimedCount", "$globalQuota"] } }] });
  if (!voucher) throw new Error("VOUCHER_UNAVAILABLE");
  try { await VOUCHER_CLAIM.create({ voucher: id, user: userId }); } catch (error) { if (error.code === 11000) throw new Error("VOUCHER_ALREADY_CLAIMED"); throw error; }
  const updated = await VOUCHER.findOneAndUpdate({ _id: id, active: true, startsAt: { $lte: now }, endsAt: { $gt: now }, $or: [{ globalQuota: null }, { $expr: { $lt: ["$claimedCount", "$globalQuota"] } }] }, { $inc: { claimedCount: 1 } }, { new: true });
  if (!updated) { await VOUCHER_CLAIM.deleteOne({ voucher: id, user: userId }); throw new Error("VOUCHER_UNAVAILABLE"); }
  return updated;
}
module.exports = { validate, create, update, deactivate, listPublic, claim };
