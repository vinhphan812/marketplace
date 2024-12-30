const { Router } = require("express");

const {
	RestfulApiConfig,
	RouteConfig,
	RestfulApiHandle,
	getRouteBasic
} = require("./classes");
const { logger } = require("../utils");

const logContent = {
	list: `\x1b[44mGET\x1b[0m\x1b[25G - "/" Get Líst Of Models (Pagination, Projection)`,
	get: `\x1b[44mGET\x1b[0m\x1b[25G - "/:id" Get Model By Id (Projection)`,
	post: `\x1b[42mPOST\x1b[0m\x1b[25G - "/" Create Model From Schema has fileds required Is True And Validation Function`,
	put: `\x1b[43mPUT\x1b[0m\x1b[25G - "/:id" Update Model From Schema Fields hasUpdate is true`,
	delete: `\x1b[41mDELETE\x1b[0m\x1b[25G - "/:id" Delete Model By Id`,
	search: `\x1b[42mPOST\x1b[0m\x1b[25G - "/search" Search with advance formula such as $and, $or, $regex`
};

/**
 * @typedef {Object|Boolean} FieldConfig
 * @property {String} fields
 */

/**
 * @typedef {Object} Message
 * @property {String} success
 * @property {String} invalid
 * @property {String} error
 */

/**
 * @typedef {Object|Boolean} RouteConfig
 * @property {Function} middleware
 * @property {Object} projection
 * @property {Message} message
 */

/**
 * @typedef {Object} RESTfulApiConfig
 * @property {RouteConfig} list - GET list config
 * @property {RouteConfig} get - GET with id config
 * @property {RouteConfig} create - POST data create config
 * @property {RouteConfig} update - PUT update info config
 * @property {RouteConfig} delete - DELETE by id config
 * @property {RouteConfig} search - POST search advance formula $and, $or, $regex
 */

/**
 * @typedef {Object} RouteMiddle
 * @property {String} path
 * @property {Function[]} middlewares
 */

/**
 * @typedef {Object} Additions
 * @property {RouteMiddle[]} routes
 */

/**
 * Advance options for config route.
 * @typedef {Object} Optional - optional config for Route Model Core
 * @property {RESTfulApiConfig} route - include default route of Restful API
 * @property {Additions} additions - additions config: route
 * @property {Boolean} pagination -  pagination optional for get list
 * @property {Object} projections - display fields optional
 * @property {String[]} populates - array of populate for model
 */

/**
 *
 * @param {mongoose.Model} model
 * @param {Optional} opt options advance for config route
 * @returns
 * @example:
 * const categoryRoute = createRoute(CATEGORY, {
 * 	route: {
 * 		list: true,
 * 		delete: true,
 * 		update: true,
 * 		get: true,
 * 		search: true,
 * 		create: {
 * 			middlewares: [
 * 				upload("categories").single("icon"),
 * 				async (req, res, next) => {
 * 					if (req.file)
 * 						req.body.icon = "/" + req.file.path.split("\\").join("/");
 * 					next();
 * 				},
 * 			],
 * 		},
 *
 * 	},
 * 	projection: { is_delete: 0, created_at: 0, updated_at: 0 },
 * 	pagination: true,
 * 	additions: {
 * 		routes: [
 * 			{path: "/abc", middlewares: [(req, res) => {res.json({data: "additional route"})}]}
 *
 * 		]
 * 	}
 * });
 */

module.exports.createRoute = function(
	model,
	opt = {
		route: {
			list: true,
			get: true,
			create: true,
			update: true,
			delete: true,
			search: true
		}
	}
) {
	if (!opt.router) throw new Error("Options.router is not required");
	if (!model) throw new Error("MODEL_IS_NOT_REQUIRED");

	opt.fields = Object.keys(model.schema.paths);

	const config = new RestfulApiConfig(model.modelName, opt);

	const handle = new RestfulApiHandle(model, config);
	const requiredKey = Object.keys(model.schema.obj).filter(
		e => model.schema.obj[e].required
	);
	const target = `+[\x1b[45m${ model.modelName }\x1b[0m] `;

	console.log(`\x1b[34m[ROUTE MODEL CORE]\x1b[0m Mapping starting...`);

	console.log(
		`[\x1b[32m${ model.modelName
		}\x1b[0m] with required fields [${ requiredKey.map(
			e => `\x1b[33m${ e }\x1b[0m`
		) }]`
	);

	const router = new Router();

	console.log(
		`Initialization [\x1b[32mRestfulAPI\x1b[0m] from [\x1b[32m${ model.modelName }\x1b[0m] Model`,
		"\n"
	);

	if (opt.additions?.routes && opt.additions.routes.length) {
		console.log("[\x1b[47mAdditions Route\x1b[0m]");
		for (let route of opt.additions.routes) {
			console.log(target + getRouteBasic(router, route, handle));
		}
	}

	console.log("\x1b[44mAuto Route From Route Model Core\x1b[0m:");

	if (opt.route.list) {
		console.log(target + logContent.list);

		router.get("/", handle.getListHandle());
	}

	if (opt.route.create) {
		console.log(target + logContent.post);
		router.post("/", handle.createHandle());
	}

	if (opt.route.get) {
		console.log(target + logContent.get);
		router.get("/:id", handle.getByIdHandle());
	}

	if (opt.route.update) {
		console.log(target + logContent.put);
		router.put("/:id", handle.updateHandle());
	}

	if (opt.route.delete) {
		console.log(target + logContent.delete);
		router.delete("/:id", handle.deleteHandle());
	}

	if (opt.route.search) {
		console.log(target + logContent.search);
		router.post("/search", handle.searchHandle());
	}

	logger("ROUTER MODEL CORE MAPPED DONE", { variant: "success" });

	opt.router.use(opt.path || "/", router);
};
