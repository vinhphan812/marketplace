const { VOUCHER, VOUCHER_CLAIM } = require("../models");
const mongoose = require("mongoose");
const cleanCode = (value) => typeof value === "string" ? value.trim().toUpperCase() : "";
const WRITABLE_FIELDS = new Set(["code", "title", "description", "discountType", "discountValue", "minimumOrder", "maximumDiscount", "startsAt", "endsAt", "globalQuota", "perUserQuota"]);
function validate(input, creating = false, existingType = "FIXED") {
  if (!input || typeof input !== "object" || Array.isArray(input)) throw new Error("VOUCHER_FIELDS_INVALID");
  if (Object.keys(input).some((key) => !WRITABLE_FIELDS.has(key))) throw new Error("VOUCHER_FIELD_INVALID");
  const fields = ["code", "title", "discountType", "discountValue", "startsAt", "endsAt"];
  if (creating && fields.some((key) => input[key] === undefined)) throw new Error("VOUCHER_FIELDS_REQUIRED");
  if (input.code !== undefined && (!cleanCode(input.code) || cleanCode(input.code).length > 64)) throw new Error("VOUCHER_CODE_INVALID");
  if (input.title !== undefined && (typeof input.title !== "string" || !input.title.trim() || input.title.length > 120)) throw new Error("VOUCHER_TITLE_INVALID");
  if (input.discountType !== undefined && !["FIXED", "PERCENTAGE"].includes(input.discountType)) throw new Error("VOUCHER_DISCOUNT_TYPE_INVALID");
  if (input.discountValue !== undefined && (!Number.isFinite(input.discountValue) || input.discountValue <= 0 || ((input.discountType || existingType) === "PERCENTAGE" && input.discountValue > 100))) throw new Error("VOUCHER_DISCOUNT_VALUE_INVALID");
  for (const field of ["minimumOrder", "maximumDiscount", "globalQuota", "perUserQuota"]) {
    if (input[field] !== undefined && input[field] !== null && (!Number.isSafeInteger(input[field]) || input[field] < (field === "perUserQuota" || field === "globalQuota" ? 1 : 0))) throw new Error("VOUCHER_LIMIT_INVALID");
  }
  if (input.perUserQuota > 1) throw new Error("VOUCHER_PER_USER_QUOTA_UNSUPPORTED");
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
  const data = { ...input };
  if (data.code !== undefined) data.code = cleanCode(data.code);
  const discountType = data.discountType || voucher.discountType;
  const discountValue = data.discountValue === undefined ? voucher.discountValue : data.discountValue;
  if (!Number.isFinite(discountValue) || discountValue <= 0 || (discountType === "PERCENTAGE" && discountValue > 100)) throw new Error("VOUCHER_DISCOUNT_VALUE_INVALID");
  const startsAt = data.startsAt === undefined ? voucher.startsAt : new Date(data.startsAt);
  const endsAt = data.endsAt === undefined ? voucher.endsAt : new Date(data.endsAt);
  if (!(startsAt < endsAt)) throw new Error("VOUCHER_DATES_INVALID");
  // A single-document conditional write avoids racing a claim against edits on standalone MongoDB.
  const query = { _id: id, claimedCount: 0, ...(voucher.__v === undefined ? {} : { __v: voucher.__v }) };
  try {
    const updated = await VOUCHER.findOneAndUpdate(query, { $set: data, $inc: voucher.__v === undefined ? {} : { __v: 1 } }, { new: true, runValidators: true });
    if (!updated) throw new Error("VOUCHER_ALREADY_CLAIMED");
    return updated;
  } catch (error) { if (error.code === 11000) throw new Error("VOUCHER_CODE_EXISTS"); throw error; }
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
  const filter = { _id: id, active: true, startsAt: { $lte: now }, endsAt: { $gt: now }, $or: [{ globalQuota: null }, { $expr: { $lt: ["$claimedCount", "$globalQuota"] } }] };
  // Reserve global capacity with one atomic voucher-document update before recording the claim.
  const reserved = await VOUCHER.findOneAndUpdate(filter, { $inc: { claimedCount: 1 } }, { new: true });
  if (!reserved) throw new Error("VOUCHER_UNAVAILABLE");
  try {
    await VOUCHER_CLAIM.create({ voucher: id, user: userId });
    return reserved;
  } catch (error) {
    // Undo only this failed reservation. Do not decrement another concurrent successful claim.
    await VOUCHER.findOneAndUpdate({ _id: id, claimedCount: { $gt: 0 } }, { $inc: { claimedCount: -1 } });
    if (error.code === 11000) throw new Error("VOUCHER_ALREADY_CLAIMED");
    throw error;
  }
}
module.exports = { validate, create, update, deactivate, listPublic, claim };
