const { Router } = require("express");

const { createRoute } = require("../core/index");

const router = new Router();
const ctrler = require("../controllers/post.controller");
const postValidate = require("../validations/post.validate");
const { POST, FAVORITE, ATTACHMENT, select } = require("../models");
const NotificationFactory = require("../modules/notification");
const { ROLE } = require("../utils/role.enum");
const { decentralization } = require("../middlewares/decentralization.middleware");
const { renameSync, mkdirSync } = require("fs");
const { join, dirname } = require("path");
const { LISTING_PRICING } = require("../models/listing-credit.model");


createRoute(POST, {
	router,
	path: "/",
	route: {
		create: {
			middlewares: [ctrler.middleCreatePost], beforeHandle: async ({ body, res }) => {
				const pricing = await LISTING_PRICING.findOne() || { daily: 1, topDaily: 2 };
				const rawDays = body.days === undefined ? 30 : body.days;
				const days = Number(rawDays);
				const topDays = Number(body.topDays === undefined ? 0 : body.topDays);
				if (!Number.isSafeInteger(days) || days < 1 || days > 365 || !Number.isSafeInteger(topDays) || topDays < 0 || topDays > days) throw new Error("LISTING_DURATION_INVALID");
				const charge = days * pricing.daily + topDays * pricing.topDaily;
				body.days = days;
				body.topDays = topDays;
				body.creditsCharged = charge;
				body.creditsTop = topDays > 0;
				return { run: async persist => {
					const session = await require("mongoose").startSession();
					try {
						let data;
						await session.withTransaction(async () => {
							const user = await require("../models").USER.updateOne({ _id: res.locals.user.id, credits: { $gte: charge } }, { $inc: { credits: -charge } }, { session });
							if (user.modifiedCount !== 1) throw new Error("INSUFFICIENT_CREDITS");
							await require("../models").CREDIT_LEDGER.create([{ user: res.locals.user.id, amount: -charge, type: "LISTING_CHARGE", reason: "Listing creation", actor: res.locals.user.id }], { session });
							data = await persist(session);
						});
						return data;
					} finally { await session.endSession(); }
				} };
			},
			afterHandle: async ({ data, body, event, req, res }) => {
				const { user } = res.locals;
				NotificationFactory.postWaitApprove(user, data);
				const images = await ATTACHMENT.find({ _id: data.images });

				await mkdirSync(join(dirname(__dirname), `/public/uploads/posts/${data.id}`));

				for (let image of images) {
					const realPath = `/public/uploads/posts/${data.id}/${image.id}.jpg`;
					await renameSync(join(dirname(__dirname), image.realPath), join(dirname(__dirname), realPath));
					await ATTACHMENT.updateOne({ _id: image }, {
						$set: {
							post: data.id,
							realPath
						}
					});
				}

			}
		},
		update: {
			middlewares: [ctrler.middleUpdatePost],
			beforeHandle: async ({ body, req, res }) => {
				const post = await POST.findById(req.params.id);
				if (!post) throw new Error("POST_NOT_FOUND");
				const contentKeys = ["title", "description", "images", "address", "category", "advanceInfo", "price"];
				const contentOnly = Object.keys(body).every(key => contentKeys.includes(key) || key === "_id");
				const days = Number(body.days === undefined ? post.days || 30 : body.days);
				const topDays = Number(body.topDays === undefined ? post.topDays || 0 : body.topDays);
				if (!Number.isSafeInteger(days) || days < 1 || days > 365 || !Number.isSafeInteger(topDays) || topDays < 0 || topDays > days) throw new Error("LISTING_DURATION_INVALID");
				if (contentOnly && days === Number(post.days || 30) && topDays === Number(post.topDays || 0)) return;
				const pricing = await LISTING_PRICING.findOne() || { daily: 1, topDaily: 2 };
				const desired = days * pricing.daily + topDays * pricing.topDaily;
				const delta = Math.max(0, desired - (post.creditsCharged || 0));
				if (delta) {
					const session = await require("mongoose").startSession();
					try {
						await session.withTransaction(async () => {
							const result = await USER.updateOne({ _id: post.createdBy, credits: { $gte: delta } }, { $inc: { credits: -delta } }, { session });
							if (result.modifiedCount !== 1) throw new Error("INSUFFICIENT_CREDITS");
							await CREDIT_LEDGER.create([{ user: post.createdBy, amount: -delta, type: "LISTING_CHARGE", reason: "Listing extension", actor: res.locals.user.id, post: post.id }], { session });
						});
						return { session, ownedSession: true };
					} catch (error) {
						await session.endSession();
						throw error;
					}
				}
				body.days = days;
				body.topDays = topDays;
				body.creditsCharged = (post.creditsCharged || 0) + delta;
				body.creditsTop = topDays > 0;
			},
			afterHandle: async ({ data, event, req, body, res }) => {
				const { user } = res.locals;
				const { id } = req.params;
				await POST.updateOne({ _id: id }, {
					$set: {
						status: "PENDING",
						reason: ""
					}
				});

				NotificationFactory.postWaitApproveThenDenied(user.id, body);

				return data;
			}
		},
		get: {
			middlewares: [ctrler.middleGetId],
			afterHandle: async ({ data, event, req, body, res }) => {
				const { user } = res.locals;
				const favorite = await FAVORITE.findOne({ user: user.id, post: data.id });
				data._doc.favorite = !!favorite?.is_favorite;

				return data;
			}
		}
	},
	softDeleteField: "is_delete",
	populateSelect: { password: 0, created_at: 0, updated_at: 0, },
	additions: {
		routes: [
			{ path: "/favorites", middlewares: [ctrler.getYourFavories] },
			{
				path: "/:id/favorite",
				middlewares: [ctrler.favoritePost]
			},
			{
				path: "/my-post",
				method: "post",
				middlewares: [ctrler.getMyPost]
			},

		]
	}
});

router.use(decentralization(ROLE.ADMIN));

router.post("/censorship", ctrler.censorshipHandle);

createRoute(POST, {
	router, path: "/", route: {
		list: true, search: true
	},
	pagination: true,
	softDeleteField: "is_delete",
	populateSelect: { ...select.default }
});


module.exports = router;
