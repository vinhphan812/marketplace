const assert = require("node:assert/strict");
const test = require("node:test");
const { calculateCharge } = require("../modules/listingCredits");
const { RestfulApiHandle, RestfulApiConfig } = require("../core/classes");

test("TOP daily charge includes the base rate", () => assert.equal(calculateCharge(1, true), 3));

test("updateHandle invokes charge callback after validation", async () => {
	let charged = false;
	const model = { schema: { obj: { title: { hasUpdate: true } } }, updateOne: async () => ({ acknowledged: true }) };
	const config = new RestfulApiConfig("TEST", { route: { list: false, get: false, create: false, update: { beforeHandle: async () => { charged = true; } }, delete: false, search: false }, fields: ["title"] });
	const [setup, validate, update] = new RestfulApiHandle(model, config).updateHandle();
	const res = { locals: {}, json(value) { this.value = value; } };
	await setup({}, res, () => {});
	await validate({ params: { id: "1" }, body: { title: "valid" } }, res, async () => update({ params: { id: "1" }, body: { title: "valid" } }, res));
	assert.equal(charged, true);
});

test("updateHandle does not invoke charge callback for invalid input", async () => {
	let charged = false;
	const model = { schema: { obj: { title: { hasUpdate: true, validateFn: () => false } } }, updateOne: async () => ({}) };
	const config = new RestfulApiConfig("TEST", { route: { list: false, get: false, create: false, update: { beforeHandle: async () => { charged = true; } }, delete: false, search: false }, fields: ["title"] });
	const [setup, validate] = new RestfulApiHandle(model, config).updateHandle();
	const res = { locals: {}, json(value) { this.value = value; } };
	await setup({}, res, () => {});
	await validate({ params: { id: "1" }, body: { title: "invalid" } }, res, () => assert.fail("invalid update proceeded"));
	assert.equal(charged, false);
});

test("create and update persistence use session returned by beforeHandle", async () => {
	const session = { withTransaction: async callback => callback(), endSession: async () => {} };
	let createSession, updateSession;
	const model = {
		schema: { obj: { title: { required: true, hasUpdate: true } } },
		create: async (body, options) => { createSession = options?.session; return body; },
		updateOne: async (filter, update, options) => { updateSession = options?.session; return {}; }
	};
	const config = new RestfulApiConfig("TEST", { route: { list: false, get: false, create: { beforeHandle: async () => ({ run: persist => persist(session) }) }, update: { beforeHandle: async () => ({ run: persist => persist(session) }) }, delete: false, search: false }, fields: ["title"] });
	const res = { locals: {}, json(value) { this.value = value; } };
	const [createSetup, createValidate, create] = new RestfulApiHandle(model, config).createHandle();
	await createSetup({}, res, () => {});
	await createValidate({ body: { title: "good" } }, res, async () => create({}, res));
	const [updateSetup, updateValidate, update] = new RestfulApiHandle(model, config).updateHandle();
	await updateSetup({}, res, () => {});
	await updateValidate({ params: { id: "1" }, body: { title: "good" } }, res, async () => update({ params: { id: "1" } }, res));
	assert.equal(createSession, session);
	assert.equal(updateSession, session);
});

test("beforeHandle failure prevents persistence", async () => {
	let persisted = false;
	const model = { schema: { obj: { title: { hasUpdate: true } } }, updateOne: async () => { persisted = true; } };
	const config = new RestfulApiConfig("TEST", { route: { list: false, get: false, create: false, update: { beforeHandle: async () => { throw new Error("abort"); } }, delete: false, search: false }, fields: ["title"] });
	const [setup, validate, update] = new RestfulApiHandle(model, config).updateHandle();
	const res = { locals: {}, json(value) { this.value = value; } };
	await setup({}, res, () => {});
	await validate({ params: { id: "1" }, body: { title: "good" } }, res, () => update({ params: { id: "1" } }, res));
	assert.equal(persisted, false);
});
