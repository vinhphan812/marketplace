const assert = require("node:assert/strict");
const test = require("node:test");
const { calculateCharge, DEFAULT_PRICING } = require("../modules/listingCredits");
test("standard listing costs one credit per day", () => assert.equal(calculateCharge(3, false), 3));
test("TOP adds two credits per day", () => assert.equal(calculateCharge(2, true), 6));
test("pricing changes only charges computed with the supplied rates", () => {
	assert.equal(calculateCharge(2, false, { daily: 4, topDaily: 7 }), 8);
	assert.equal(calculateCharge(2, false, DEFAULT_PRICING), 2);
});
test("rejects invalid durations and rates", () => {
	assert.throws(() => calculateCharge(0, false), /DAYS_INVALID/);
	assert.throws(() => calculateCharge(1, false, { daily: -1, topDaily: 2 }), /DAILY_RATE_INVALID/);
});

test("ledger schema permits refund enum and rejects legacy invalid listing refund", () => {
	const { CREDIT_LEDGER } = require("../models/listing-credit.model");
	const type = CREDIT_LEDGER.schema.path("type");
	assert.ok(type.enumValues.includes("REFUND"));
	assert.ok(!type.enumValues.includes("LISTING_REFUND"));
});
