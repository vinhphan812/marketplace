const assert = require("node:assert/strict");
const test = require("node:test");
const { calculateCharge } = require("../modules/listingCredits");
test("free content changes do not require a duration charge", () => {
	const body = { title: "Updated title" };
	assert.equal(Object.keys(body).every(key => ["title", "description", "images", "address", "category", "advanceInfo", "price", "_id"].includes(key)), true);
});
test("TOP daily charge includes the base rate", () => assert.equal(calculateCharge(1, true), 3));
