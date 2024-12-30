const { Router } = require("express");

const router = new Router();

const ctrler = require("../controllers/notification.controller");
const { createRoute } = require("../core");
const { NOTIFICATION } = require("../models");

router.get("/sync", ctrler.getNotify);

router.get("/count", ctrler.getCount);

router.get("/category", ctrler.getCategoryNotification);

router.put("/", ctrler.seenNotify);

router.put("/all", ctrler.seenAllNotify);

router.get("/total-by-type", ctrler.totalByType);

createRoute(NOTIFICATION, {
	router: router, path: "/", route: {
		list: {
			middlewares: [(req, res, next) => {
				const { user } = res.locals;
				res.locals.query = {
					user: user.id
				};
				next();
			}]
		}
	}, pagination: true,
	sortOptions: { created_at: -1 }
});

module.exports = router;
