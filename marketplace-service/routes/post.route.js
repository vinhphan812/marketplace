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


createRoute(POST, {
	router,
	path: "/",
	route: {
		create: {
			middlewares: [ctrler.middleCreatePost], afterHandle: async ({ data, body, event, req, res }) => {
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
