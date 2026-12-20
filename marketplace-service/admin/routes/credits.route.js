const { Router } = require("express");
const mongoose = require("mongoose");
const { USER, LISTING_PRICING, CREDIT_LEDGER } = require("../../models");
const { adjustCredits } = require("../../modules/listingCredits");
const router = Router();
router.get("/pricing", async (req, res) => {
	let pricing = await LISTING_PRICING.findOne();
	if (!pricing) pricing = { daily: 1, topDaily: 2 };
	res.json({ success: true, data: { ...pricing.toObject?.() || pricing, paymentEnabled: false } });
});
router.put("/pricing", async (req, res) => {
	const { daily, topDaily } = req.body;
	if (!Number.isSafeInteger(daily) || daily <= 0 || !Number.isSafeInteger(topDaily) || topDaily < 0) return res.status(400).json({ success: false, message: "PRICING_INVALID" });
	const pricing = await LISTING_PRICING.findOneAndUpdate({}, { $set: { daily, topDaily } }, { upsert: true, new: true, setDefaultsOnInsert: true });
	res.json({ success: true, data: pricing });
});
router.get("/wallet", async (req, res) => {
 const userId = res.locals.user.id;
 const user = await USER.findById(userId, { credits: 1 });
 const history = await CREDIT_LEDGER.find({ user: userId }).sort({ created_at: -1 }).limit(100);
 res.json({ success: true, data: { credits: user?.credits || 0, history } });
});
router.post("/users/:id/credits", async (req, res) => {
	try {
		const session = await mongoose.startSession();
		try {
			await adjustCredits({ userId: req.params.id, amount: req.body.amount, reason: req.body.reason, actorId: res.locals.user.id, session });
		} finally { await session.endSession(); }
		const user = await USER.findById(req.params.id, { credits: 1 });
		res.json({ success: true, data: { userId: user.id, credits: user.credits } });
	} catch (error) { res.status(400).json({ success: false, message: error.message }); }
});
router.get("/users/:id/credits/ledger", async (req, res) => {
	const data = await CREDIT_LEDGER.find({ user: req.params.id }).sort({ created_at: -1 }).limit(100);
	res.json({ success: true, data });
});
module.exports = router;
