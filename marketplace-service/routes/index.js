const { Router } = require("express");
const { USER, LISTING_PRICING, CREDIT_LEDGER } = require("../models");
const creditsSelfRoute = Router();
creditsSelfRoute.get("/credits/pricing", async (req, res) => {
	const pricing = await LISTING_PRICING.findOne() || { daily: 1, topDaily: 2 };
	res.json({ success: true, data: { ...pricing.toObject?.() || pricing, paymentEnabled: false } });
});
creditsSelfRoute.get("/credits/wallet", async (req, res) => {
	const userId = res.locals.user.id;
	const user = await USER.findById(userId, { credits: 1 });
	const history = await CREDIT_LEDGER.find({ user: userId }).sort({ created_at: -1 }).limit(100);
	res.json({ success: true, data: { credits: user?.credits || 0, history } });
});

const userRoute = require("./user.route");
const publicRoute = require("./public.route");
const authMiddleware = require("../middlewares/auth.middleware");
const authRoute = require("./auth.route");
const adminRoute = require("../admin/routes");
const storagesRoute = require("./storage.route");

const postRoute = require("./post.route");

const notificationRoute = require("./notification.route");
const voucherRoute = require("./voucher.route");
const { createRoute } = require("../core");
const { CATEGORY } = require("../models");
const { decentralization } = require("../middlewares/decentralization.middleware");
const { ROLE } = require("../utils/role.enum");

const router = Router();

router.use("/public", publicRoute);
router.use("/auth", authRoute);

// authentication middleware
router.use(authMiddleware);

router.use("/posts", postRoute);
router.use("/users", userRoute);
router.use("/storages", storagesRoute);
router.use("/notification", notificationRoute);
router.use(voucherRoute);
router.use(creditsSelfRoute);

createRoute(CATEGORY, {
	router,
	path: "/categories",
	route: {
		delete: {
			middlewares: [async (req, res, next) => {
				const { id } = req.params;

				if (id !== 24) {
					res.locals.response.fail({ message: res.locals.id_invalid });
				}

				await res.locals.currentModel.updateMany({ parent: id }, { $set: { is_delete: true } });

				next();
			}]
		}, update: true, get: {
			projection: { advancedSchemaInfo: 1 }
		}, create: {
			middlewares: []
		}
	},
	softDeleteField: "is_delete",
	sortOptions: {},
	projection: { is_delete: 0, created_at: 0, updated_at: 0 },
	pagination: false,
	additions: {
		routes: [{
			path: "/:id/schema",
			method: "GET",
			description: "GET schema advance info for [CATEGORY]",
			middlewares: [async (req, res) => {
				const { success } = res.locals.response;
				const { currentModel } = res.locals;
				const { id } = req.params;

				const data = await currentModel.findOne({ _id: id }, "advancedSchemaInfo");

				res.json(success({ data: data.advancedSchemaInfo }));
			}]
		}]
	}
});

router.use(adminRoute);

module.exports = router;
