const { filter2Query, filterMaker, getPopulate } = require("./mongoAdvanceSearch");
const { message } = require("../utils/message_term");

function getType(typeFn) {
	return typeFn.schemaName || typeFn.name;
}


const MESSAGES = {
	INVALID_FIELD: "INVALID_FIELDS"
};

class MessageConfig {
	constructor(data, modelName) {
		this.create_success = data.create_success || `CREATED_${modelName}_SUCCESSFUL`;
		this.invalid = data.invalid || `${modelName}_INVALID`;
		this.error = data.error || "{error}";
		this.update_success = data.update_success || `UPDATED_${modelName}_SUCCESSFUL`;
		this.delete_success = data.delete_success || `DELETED_${modelName}_SUCCESSFUL`;
		this.not_found = data.not_found || `${modelName}_NOT_FOUND`;
		this.id_invalid = data.id_invalid || `ID_INVALID`;
	}
}

class RouteConfig {
	constructor(data) {
		this.middlewares = data?.middlewares || [];
		this.projection = data?.projection || {};
		/**
		 * Handle before and after the CRUD operation.
		 */
		this.beforeHandle = data.beforeHandle || (async () => {});
		this.afterHandle = data.afterHandle || (({ data, event, req, res, body }) => {
		});
	}
}

class ResponseHandle {
	constructor(response) {
		this.success = response.success || this.defaultResponseSuccess;
		this.fail = response.fail || this.defaultResponseFailure;
	}

	defaultResponseSuccess(args) {
		return { success: true, ...args };
	}

	defaultResponseFailure(args) {
		return { success: false, ...args };
	}
}

class RestfulApiConfig {
	constructor(modelName, opt) {
		this.list = new RouteConfig(opt.route.list || {});
		this.get = new RouteConfig(opt.route?.get || {});
		this.create = new RouteConfig(opt.route?.create || {});
		this.update = new RouteConfig(opt.route?.update || {});
		this.delete = new RouteConfig(opt.route?.delete || {});
		this.search = new RouteConfig(opt.route?.search || {});

		this.response = new ResponseHandle(opt.response || {});
		this.message = new MessageConfig(opt.route?.messages || {}, modelName);

		this.projection = opt.fields.reduce((r, e) => ({ ...r, [e]: 1 }), {});
		this.projection = { ...this.projection, ...(opt.projection || {}) };
		this.sortOptions = opt.sortOptions || {};
		this.pagination = opt?.pagination || false;
		this.softDeleteField = opt?.softDeleteField || false;
		this.populates = opt?.populates || [];
		this.populateSelect = opt?.populateSelect || {};
	}
}

const idValidate = (req, res, next) => {
	const { id } = req.params;
	// length 24 charactor using for MongoDB
	if (id.length === 24) {
		next();
	} else {
		return res.json({ success: false, message: "ID_INVALID" });
	}
};

const getSelectFields = (projection) => {
	return Object.keys(projection).filter(e => projection[e] !== 0);
};

class RestfulApiHandle {
	/**
	 *
	 * @param {Mongoose.model} model
	 * @param {RESTfulApiConfig} opt
	 */
	constructor(model, opt) {
		this.model = model;
		this.schema = this.model.schema.obj;
		this.routeConfig = opt;
		this.response = opt.response;

		this.applyHandle.bind(this);
	}

	addResponseHandle() {
		return (req, res, next) => {
			res.locals.response = this.response;
			res.locals.currentModel = this.model;
			res.locals.message = this.routeConfig.message;
			next();
		};
	}

	applyHandle(middlewares) {
		return [this.addResponseHandle(), ...middlewares];
	}

	getListHandle() {
		const { middlewares, projection: projectionRoute, afterHandle } = this.routeConfig.list;
		const { projection, softDeleteField, populates, populateSelect } = this.routeConfig;

		const selectedFields = getSelectFields({ ...projection, ...projectionRoute });

		const handle = async (req, res) => {
			// URL Pattern Concept:
			// filter[0][field]="exam_date"
			// filter[0][type]=">="
			// filter[0][value]=1696611600000
			// filter[1][field]="exam_date"
			// filter[1][type]="<="
			// filter[1][value]=1696654800000
			// filter[2][field]="is_approved"
			// filter[2][type]="="
			// filter[2][value]=false
			// page=1
			// size=20
			let { page = 1, size = 10, filters, includes } = req.query;

			const { query } = res.locals;

			page = page > 0 ? page : 1;

			let filterObj = {};

			const populateGrant = [...populates];

			if (includes) {
				populateGrant.push(...includes.split(","));
			}

			const populateArrObj = getPopulate(populateGrant, populateSelect);

			try {
				filterObj = filter2Query(filters);
			} catch (err) {
			}

			if (this.routeConfig.softDeleteField) {
				filterObj[softDeleteField] = false;
			}

			if (query) {
				filterObj = { ...filterObj, ...query };
			}

			let data;

			if (this.routeConfig.pagination) {
				const list = await this.model.find(filterObj, selectedFields)
					.sort(this.routeConfig.sortOptions)
					.skip((page - 1) * size)
					.limit(size).populate(populateArrObj);
				const count = await this.model.count(filterObj);
				data = {
					data: list, count, totalPages: Math.ceil(count / size)
				};
			} else {
				data = await this.model.find(filterObj, selectedFields).sort(this.routeConfig.sortOptions).populate(populateArrObj);
			}

			/**
			 * AfterEvent Applied
			 */
			data = await afterHandle({ data, event: "list", req, body: {}, res }) || data;

			try {
				res.json(this.response.success({ data }));
			} catch (error) {
				res.json({ success: false, message: error.message });
			}
		};
		return this.applyHandle([...middlewares, handle]);
	}

	searchHandle() {
		const { middlewares, projection: projectionRoute, afterHandle } = this.routeConfig.search;
		const { projection, softDeleteField, populates, populateSelect, sortOptions } = this.routeConfig;

		const { message } = this.routeConfig;

		const selectedFields = getSelectFields({ ...projection, ...projectionRoute });

		const handle = async (req, res, next) => {
			let { page = 1, size = 10, includes } = req.query;
			const { query } = res.locals;

			page = page > 0 ? page : 1;

			let filter = req.body;

			if (filter) {
				filter = filterMaker(filter);
			}

			if (query) {
				filter = { ...filter, ...filterMaker(query) };
			}

			try {
				const populateGrant = [...populates];

				if (includes) {
					populateGrant.push(...includes.split(","));
				}

				const populateArrObj = getPopulate(populateGrant, populateSelect);

				let data;

				if (this.routeConfig.pagination) {
					const list = await this.model.find(filter, selectedFields)
						.sort(sortOptions)
						.skip((page - 1) * size)
						.limit(size).populate(populateArrObj);

					const count = await this.model.count(filter);

					data = {
						size,
						data: list,
						count,
						totalPages: Math.ceil(count / size)
					};
				} else {
					data = await this.model.find(filter, selectedFields).sort(sortOptions).populate(populateArrObj);
				}

				/**
				 * AfterEvent Applied
				 */
				data = await afterHandle({ data, event: "search", req, body: {}, res }) || data;

				res.json({ success: true, data });
			} catch (e) {
				res.json({ success: false, message: e.message });
			}
		};


		return this.applyHandle([...middlewares, handle]);
	}

	getByIdHandle() {
		const { middlewares, projection: projectionRoute, afterHandle } = this.routeConfig.get;
		const { projection, softDeleteField, message, populates, populateSelect } = this.routeConfig;

		const withDeleteFields = softDeleteField ? { [softDeleteField]: false } : {};

		const selectedFields = getSelectFields({ ...projection, ...projectionRoute });

		const handle = async (req, res) => {
			try {
				const { id } = req.params;
				const { query } = res.locals;
				const { includes } = req.query;

				const populateGrant = [...populates];

				if (includes) {
					populateGrant.push(...includes.split(","));
				}

				const populateArrObj = getPopulate(populateGrant, populateSelect);

				let data = await this.model.findOne({ $and: [{ _id: id }, (query ? query : {})], ...withDeleteFields }, selectedFields).populate(populateArrObj);

				if (!data) {
					throw new Error(message.not_found);
				}

				/**
				 * AfterEvent Applied
				 */
				data = await afterHandle({ data, event: "get", req, body: {}, res }) || data;

				res.json(this.response.success({ data }));
			} catch (error) {
				res.json(this.response.fail({ message: error.message }));
			}
		};

		return this.applyHandle([...middlewares, idValidate, handle]);
	}

	createHandle() {
		const { middlewares, afterHandle, beforeHandle } = this.routeConfig.create;
		const { message } = this.routeConfig;

		const validate = async (req, res, next) => {
			try {
				const { body } = req;

				const requiredKey = Object.keys(this.schema).filter(e => this.schema[e].required);

				const createBody = {};

				for (let item of requiredKey) {
					if (!body[item]) {
						throw this.getInfoValidMessage(requiredKey);
					}
					const validateArgs = {
						value: body[item], model: this.model, body: body
					};

					const isValid = this.schema[item].validateFn ? await this.schema[item].validateFn(validateArgs) : !!body[item];
					if (isValid) {
						createBody[item] = body[item];
					} else {
						throw this.getInvalidFieldMessage(item);
					}
				}
				res.locals.body = createBody;
				next();
			} catch (error) {
				res.json(error instanceof Error ? this.response.fail({
					message: error.message
				}) : error);
			}
		};
		const createHandle = async (req, res, next) => {
			const { body } = res.locals;
			try {
				const context = await beforeHandle({ data: undefined, body, event: "create", req, res });
				const save = async session => this.model.create(body, session ? { session } : undefined);
				let data;
				if (context?.ownedSession) {
					try {
						data = await context.session.withTransaction(() => save(context.session));
					} finally { await context.session.endSession(); }
				} else {
					data = context?.run ? await context.run(save) : await save(context?.session);
				}
				/**
				 * AfterEvent Applied
				 */
				data = await afterHandle({ data, body, event: "create", req, res }) || data;

				res.json(this.response.success({
					data: { data, message: message.create_success }
				}));
			} catch (error) {
				res.json(this.response.fail({ message: error.message }));
			}
		};

		return this.applyHandle([...middlewares, validate, createHandle]);
	}

	updateHandle() {
		const { middlewares, afterHandle, beforeHandle } = this.routeConfig.update;
		const { message } = this.routeConfig;
		const validate = async (req, res, next) => {
			try {
				const { body } = req;

				const hasEditorKey = Object.keys(this.schema).filter(e => this.schema[e].hasUpdate);

				const updateBody = {};

				for (let item of Object.keys(body)) {
					if (hasEditorKey.includes(item)) {
						const validateArgs = {
							value: body[item], model: this.model, body: body
						};
						const isValid = this.schema[item].validateFn ? await this.schema[item].validateFn(validateArgs) : !!body[item];

						if (isValid) {
							updateBody[item] = body[item];
						} else {
							throw this.getInvalidFieldMessage(item);
						}
					}
				}

				res.locals.body = updateBody;
				next();
			} catch (error) {
				res.json(error instanceof Error ? this.response.fail({
					message: error.message
				}) : error);
			}
		};
		const updateHandle = async (req, res, next) => {
			const { body } = res.locals;
			const { id } = req.params;
			let context;
			try {
				context = await beforeHandle({ data: undefined, body, event: "update", req, res });
			} catch (error) {
				return res.json(this.response.fail({ message: error.message }));
			}

			const save = async session => this.model.updateOne({ _id: id }, { $set: body }, session ? { session } : undefined);
			let data;
			if (context?.ownedSession) {
				try {
					data = await context.session.withTransaction(() => save(context.session));
				} finally { await context.session.endSession(); }
			} else {
				data = context?.run ? await context.run(save) : await save(context?.session);
			}

			/**
			 * AfterEvent Applied
			 */
			data = await afterHandle({ data, body: { ...body, id }, event: "update", req, res }) || data;
			res.json(this.response.success({
				message: message.update_success
			}));
		};
		return this.applyHandle([...middlewares, validate, updateHandle]);
	}

	deleteHandle() {

		const { middlewares, afterHandle } = this.routeConfig.delete;
		const { message } = this.routeConfig;

		const handle = async (req, res, next) => {
			try {
				const { id } = req.params;
				let data;
				if (this.routeConfig.softDeleteField) {
					data = await this.model.updateOne({ _id: id }, {
						$set: {
							is_delete: true
						}
					});
				} else {
					data = await this.model.deleteOne({ _id: id });
				}

				/**
				 * AfterEvent Applied
				 */
				data = await afterHandle({ data, body: {}, event: "delete", req, res });

				res.json(this.response.success({ message: message.delete_success }));
			} catch (e) {
				res.json(this.response.fail({ message: e.message }));
			}
		};

		return this.applyHandle([...middlewares, idValidate, handle]);
	}

	getInvalidFieldMessage(key) {
		return this.response.fail({
			message: message?.invalid || MESSAGES.INVALID_FIELD,
			fields: [{
				[key]: getType(this.schema[key].type), sub: this.schema[key].description || ""

			}]
		});
	}

	getInfoValidMessage(fields) {
		return this.response.fail({
			message: message?.invalid || MESSAGES.INVALID_FIELD,
			fields: fields.map(e => {
				console.log(e);
				return {
					[e]: getType(this.schema[e].type), sub: this.schema[e].description || ""

				};
			})
		});
	}
}

const BG_COLORS = {
	post: 42, delete: 41, put: 43, get: 44
};

/**
 * USING CREATE ADDITION ROUTES
 * @param {Express.Router} router Router of [Express.Router](https://expressjs.com/en/5x/api.html#express.router).
 * @param {string} path is endpoint.
 * @param {string} method is a [HTTP REQUEST METHOD](https://developer.mozilla.org/en-US/docs/Web/HTTP/Methods).
 * @param {Express.RequestHandler[]} middlewares is a function handle for endpoint [Handler](https://hac.com).
 * @param {string} description is a description for route, this will be display in log when run server.
 * @param {RestfulApiHandle} restfulApiHandle is a class handle code of Router Model Core.
 * @return {string}
 */
function getRouteBasic(router, { path, method, middlewares, description }, restfulApiHandle) {
	if (!middlewares.length) throw new Error("MIDDLEWARES_IS_NOT_REQUIRED");
	if (!path) throw new Error("ADDITION_ROUTE_PATH_IS_NOT_REQUIRED");

	const handle = restfulApiHandle.applyHandle(middlewares);
	method = method || "GET";

	switch (method.toLowerCase()) {
		case "post":
			router.post(path, handle);
			break;
		case "put":
			router.put(path, handle);
			break;
		case "delete":
			router.delete(path, handle);
			break;
		case "get":
		default:
			router.get(path, handle);

	}

	return `\x1b[${BG_COLORS[method.toLowerCase()]}m${method.toUpperCase()}\x1b[0m\x1b[25G - "${path}" ${description || "No Description Provided... Yet..."}`;
}

module.exports = {
	RestfulApiConfig, RouteConfig, MessageConfig, ResponseHandle, RestfulApiHandle, getRouteBasic
};
