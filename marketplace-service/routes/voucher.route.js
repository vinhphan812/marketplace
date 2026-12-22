const { Router } = require("express");
const { VOUCHER_CLAIM } = require("../models");
const vouchers = require("../modules/vouchers");
const router = Router();
const respondError = (res, error) => res.status(error.message === "VOUCHER_NOT_FOUND" ? 404 : error.message === "VOUCHER_ALREADY_CLAIMED" ? 409 : 400).json({ success: false, message: error.message || "VOUCHER_REQUEST_FAILED" });
router.get("/vouchers", async (req, res) => {
  try { const items = await vouchers.listPublic(res.locals.user.id); const claims = await VOUCHER_CLAIM.find({ user: res.locals.user.id }).populate("voucher").sort({ claimed_at: -1 }).lean(); res.json({ success: true, data: { available: items, claimed: claims } }); } catch (error) { respondError(res, error); }
});
router.post("/vouchers/:id/claim", async (req, res) => {
  try { res.json({ success: true, data: await vouchers.claim(req.params.id, res.locals.user.id) }); } catch (error) { respondError(res, error); }
});
module.exports = router;
