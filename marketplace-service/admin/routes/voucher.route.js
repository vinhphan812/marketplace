const { Router } = require("express");
const { VOUCHER, VOUCHER_CLAIM } = require("../../models");
const vouchers = require("../../modules/vouchers");
const router = Router();
const fail = (res, error) => res.status(error.message === "VOUCHER_NOT_FOUND" ? 404 : error.message === "VOUCHER_ALREADY_CLAIMED" ? 409 : 400).json({ success: false, message: error.message || "VOUCHER_REQUEST_FAILED" });
router.get("/", async (req, res) => {
  try { res.json({ success: true, data: await VOUCHER.find().sort({ created_at: -1 }).lean() }); } catch (error) { fail(res, error); }
});
router.post("/", async (req, res) => {
  try { res.status(201).json({ success: true, data: await vouchers.create(req.body) }); } catch (error) { fail(res, error); }
});
router.put("/:id", async (req, res) => {
  try { res.json({ success: true, data: await vouchers.update(req.params.id, req.body) }); } catch (error) { fail(res, error); }
});
router.delete("/:id", async (req, res) => {
  try { res.json({ success: true, data: await vouchers.deactivate(req.params.id) }); } catch (error) { fail(res, error); }
});
router.get("/:id/claims", async (req, res) => {
  try { res.json({ success: true, data: await VOUCHER_CLAIM.find({ voucher: req.params.id }).populate("user", "username email").sort({ claimed_at: -1 }).lean() }); } catch (error) { fail(res, error); }
});
module.exports = router;
