const DEFAULT_PRICING = Object.freeze({ daily: 1, topDaily: 2 });
function positiveAmount(value, name) {
	if (!Number.isSafeInteger(value) || value <= 0) throw new Error(`${name}_INVALID`);
	return value;
}
function calculateCharge(days, isTop, pricing = DEFAULT_PRICING) {
	positiveAmount(days, "DAYS");
	const daily = positiveAmount(pricing.daily, "DAILY_RATE");
	const topDaily = isTop ? positiveAmount(pricing.topDaily, "TOP_DAILY_RATE") : 0;
	const amount = days * (daily + topDaily);
	if (!Number.isSafeInteger(amount)) throw new Error("CHARGE_INVALID");
	return amount;
}
async function adjustCredits({ userId, amount, reason, actorId, session }) {
	if (!Number.isSafeInteger(amount) || amount === 0) throw new Error("AMOUNT_INVALID");
	if (!reason || !String(reason).trim()) throw new Error("REASON_REQUIRED");
	const { USER, CREDIT_LEDGER } = require("../models");
	const filter = amount < 0 ? { _id: userId, credits: { $gte: -amount } } : { _id: userId };
	const apply = async (tx) => {
		const result = await USER.updateOne(filter, { $inc: { credits: amount } }, { session: tx });
		if (result.modifiedCount !== 1) throw new Error(amount < 0 ? "INSUFFICIENT_CREDITS" : "USER_NOT_FOUND");
		await CREDIT_LEDGER.create([{ user: userId, amount, reason: String(reason).trim(), actor: actorId, type: amount > 0 ? "TOP_UP" : "ADJUSTMENT" }], tx ? { session: tx } : {});
	};
	if (session) return session.withTransaction(() => apply(session));
	return apply(null);
}
module.exports = { DEFAULT_PRICING, calculateCharge, adjustCredits };
