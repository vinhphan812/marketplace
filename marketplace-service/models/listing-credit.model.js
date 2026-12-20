const mongoose = require("mongoose");
const { Schema } = mongoose;
const { SCHEMA_OPTION } = require("../utils/constaints");

const pricingSchema = new Schema({ daily: { type: Number, default: 1, min: 1 }, topDaily: { type: Number, default: 2, min: 0 } }, { ...SCHEMA_OPTION, collection: "LISTING_PRICING" });
const ledgerSchema = new Schema({
	user: { type: Schema.Types.ObjectId, ref: "USER", required: true, index: true }, amount: { type: Number, required: true },
	type: { type: String, enum: ["TOP_UP", "ADJUSTMENT", "LISTING_CHARGE", "REFUND"], required: true }, reason: { type: String, required: true },
	actor: { type: Schema.Types.ObjectId, ref: "USER" }, post: { type: Schema.Types.ObjectId, ref: "POST" }, created_at: { type: Date, default: Date.now }
}, { versionKey: false, collection: "CREDIT_LEDGER" });
module.exports = {
	LISTING_PRICING: mongoose.models.LISTING_PRICING || mongoose.model("LISTING_PRICING", pricingSchema),
	CREDIT_LEDGER: mongoose.models.CREDIT_LEDGER || mongoose.model("CREDIT_LEDGER", ledgerSchema)
};
