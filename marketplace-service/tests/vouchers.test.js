const assert = require("node:assert/strict");
const test = require("node:test");
const { validate } = require("../modules/vouchers");

test("voucher validation normalizes codes and requires a valid date range", () => {
  assert.doesNotThrow(() => validate({ code: " save10 ", title: "Save", discountType: "PERCENTAGE", discountValue: 10, startsAt: "2026-01-01", endsAt: "2026-02-01" }, true));
  assert.throws(() => validate({ code: "SAVE", title: "Save", discountType: "PERCENTAGE", discountValue: 101, startsAt: "2026-02-01", endsAt: "2026-01-01" }, true), /VOUCHER_DISCOUNT_VALUE_INVALID/);
  assert.throws(() => validate({ code: "SAVE", title: "Save", discountType: "FIXED", discountValue: 100, startsAt: "2026-02-01", endsAt: "2026-01-01" }, true), /VOUCHER_DATES_INVALID/);
});
test("voucher validation rejects unsupported per-user quotas above one", () => {
  assert.throws(() => validate({ perUserQuota: 2 }), /VOUCHER_PER_USER_QUOTA_UNSUPPORTED/);
});
test("voucher validation rejects unsafe quotas and values", () => {
  assert.throws(() => validate({ perUserQuota: 0 }), /VOUCHER_LIMIT_INVALID/);
  assert.throws(() => validate({ globalQuota: 1.5 }), /VOUCHER_LIMIT_INVALID/);
  assert.throws(() => validate({ minimumOrder: -1 }), /VOUCHER_LIMIT_INVALID/);
});
test("percentage bounds apply when only the discount value changes", () => {
  assert.throws(() => validate({ discountValue: 101 }, false, "PERCENTAGE"), /VOUCHER_DISCOUNT_VALUE_INVALID/);
});
test("voucher create and update reject server-managed and unknown fields", () => {
  assert.throws(() => validate({ code: "SAVE", title: "Save", discountType: "FIXED", discountValue: 10, startsAt: "2026-01-01", endsAt: "2026-02-01", claimedCount: 9 }, true), /VOUCHER_FIELD_INVALID/);
  assert.throws(() => validate({ active: false }), /VOUCHER_FIELD_INVALID/);
  assert.throws(() => validate({ surprise: true }), /VOUCHER_FIELD_INVALID/);
});
