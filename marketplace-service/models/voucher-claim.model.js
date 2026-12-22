const mongoose = require("mongoose");
const { Schema } = mongoose;
const claimSchema = new Schema({
  voucher: { type: Schema.Types.ObjectId, ref: "VOUCHER", required: true },
  user: { type: Schema.Types.ObjectId, ref: "USER", required: true },
  claimed_at: { type: Date, default: Date.now },
}, { versionKey: false, collection: "VOUCHER_CLAIM" });
claimSchema.index({ voucher: 1, user: 1 }, { unique: true });
module.exports = mongoose.models.VOUCHER_CLAIM || mongoose.model("VOUCHER_CLAIM", claimSchema);
