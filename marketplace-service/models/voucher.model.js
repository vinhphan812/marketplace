const mongoose = require("mongoose");
const { Schema } = mongoose;

const voucherSchema = new Schema({
  code: { type: String, required: true, trim: true, uppercase: true },
  title: { type: String, required: true, trim: true },
  description: { type: String, default: "" },
  discountType: { type: String, enum: ["FIXED", "PERCENTAGE"], required: true },
  discountValue: { type: Number, required: true, min: 0 },
  minimumOrder: { type: Number, default: 0, min: 0 },
  maximumDiscount: { type: Number, default: null, min: 0 },
  startsAt: { type: Date, required: true },
  endsAt: { type: Date, required: true },
  globalQuota: { type: Number, default: null, min: 1 },
  perUserQuota: { type: Number, default: 1, min: 1 },
  claimedCount: { type: Number, default: 0, min: 0 },
  active: { type: Boolean, default: true },
}, { timestamps: { createdAt: "created_at", updatedAt: "updated_at" }, versionKey: false, collection: "VOUCHER" });
voucherSchema.index({ code: 1 }, { unique: true, collation: { locale: "en", strength: 2 } });
module.exports = mongoose.models.VOUCHER || mongoose.model("VOUCHER", voucherSchema);
