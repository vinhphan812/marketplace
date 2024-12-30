const express = require("express");

const { createRoute } = require("../core");
const { CATEGORY, POST, FAVORITE, select } = require("../models");
const { getListForYou } = require("../controllers/post.controller");
const JWTStrategy = require("../modules/jwt");
const userMiddleware = require("../middlewares/user.middleware");
const { Schema } = require("mongoose");
const ctrler = require('../controllers/public.controller');

const router = express.Router();

// {host}/api/public/*

router.post("/suggestions", ctrler.getSuggestions);

createRoute(CATEGORY, {
	router,
	path: "/categories",
	route: {
		list: {
			projection: select.category.list
		},
		get: true
	},
	softDeleteField: "is_delete",
	projection: { ...select.default.time_stamp, ...select.default.is_delete, },
	pagination: false
});

createRoute(POST, {
	router,
	path: "/posts",
	route: {
		list: {
			middlewares: [(req, res, next) => {
				req.query = {
					filters: [{ field: "status", type: "=", value: "APPROVED" }]
				};
				next();
			}],
		},
		get: {
			middlewares: [userMiddleware, (req, res, next) => {
				const { user } = res.locals;
				res.locals.query = { $or: [{ status: "APPROVED" }, ...(user ? [{ createdBy: user.id }] : [])] };
				next();
			}], afterHandle: async ({ data, event, req, body, res }) => {
				const { user } = res.locals;
				if (user) {
					const favorite = await FAVORITE.findOne({ user: user.id, post: data.id });
					data._doc.favorite = !!favorite?.is_favorite;
				}

				return data;
			}
		},
		search: {
			middlewares: [async (req, res, next) => {
				res.locals.query = { status: "APPROVED" };

				const body = req.body;

				if (body.category) {
					const data = await CATEGORY.find({ parent: body.category });
					if (data.length) {
						req.body.category = data.map(e => e.id);
					}
				}

				console.log(req.body);

				next();
			}]
		}

	},
	pagination: true,
	populateSelect: { ...select.default.time_stamp, ...select.user.public },
	additions: {
		routes: [
			{ path: "/for-you", middlewares: [getListForYou] },
			{ path: "/similar", method: "post", middlewares: [ctrler.getSimilar] }
		]
	}
})


module.exports = router;
