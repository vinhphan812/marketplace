const { POST, ATTACHMENT, FAVORITE, select } = require("../models/");
const NotificationFactory = require("../modules/notification");
const { ROLE } = require("../utils/role.enum");
const { getPopulate } = require("../core/mongoAdvanceSearch");
const { Schema } = require('mongoose');

module.exports = {
	censorshipHandle: async (req, res, next) => {
		try {
			const { _id, reason, isApproved } = req.body;

			const post = await POST.findOne({ _id, status: "PENDING" });

			if (!post) {
				throw new Error("POST_NOT_EXITED");
			}

			if (!isApproved && !reason) {
				throw new Error("POST_DENIED_REQUIRED_REASON");
			}

			if (!isApproved && post.creditsCharged > 0) {
				await adjustCredits({ userId: post.createdBy, amount: post.creditsCharged, reason: "Rejected listing refund", actorId: res.locals.user?.id });
				post.creditsCharged = 0;
			}
			post.status = isApproved ? "APPROVED" : "DENIED";

			if (isApproved) {
				post.approvedDate = new Date();
			} else {
				post.reason = reason || "";
			}


			post.save();

			NotificationFactory[isApproved ? "approvedNotify" : "deniedNotify"](post.createdBy.toString(), post, reason);

			res.json({ success: true, data: { message: isApproved ? "APPROVED_SUCCESS" : "DENIED_SUCCESS" } })
		} catch (error) {
			res.json({ success: false, message: error.message });
		}
	},
	favoritePost: async (req, res, next) => {
		const { id } = req.params;
		const { user } = res.locals;
		const { success, fail } = res.locals.response;
		const { currentModel } = res.locals;

		const post = await currentModel.findOne({ _id: id });

		if (!post) {
			return res.json(fail({ message: "POST_NOT_FOUND" }));
		}

		const favorite = await FAVORITE.findOne({ user: user.id, post: id });

		if (favorite) {
			FAVORITE.updateOne({ _id: favorite.id }, {
				$set: {
					is_favorite: !favorite.is_favorite
				}
			}).exec()
		} else {
			await FAVORITE.create({
				user: user.id,
				post: id,
				is_favorite: true
			})
		}
		res.json(success({ message: "CREATE_FAVORITE_SUCCESS" }));
	},
	middleUpdatePost: async (req, res, next) => {
		const { user } = res.locals;
		const { id } = req.params;
		const role = user.role || ROLE.USER;
		const { fail } = res.locals.response;

		const post = await POST.findOne({ _id: id, createdBy: user.id });
		if (!post && role == ROLE.USER) {
			return res.json(fail({
				type: "role",
				message: "PERMISSION_DENIED"
			}))
		}

		next();
	},
	middleGetId: async (req, res, next) => {
		const { user } = res.locals;
		const { id } = req.params;
		const role = user.role || ROLE.USER;

		const post = await POST.findOne({ _id: id, createdBy: user.id });

		if (role == ROLE.USER && !post)
			res.locals.query = {
				status: "APPROVED"
			};
		next();
	},
	middleCreatePost: (req, res, next) => {
		const { user } = res.locals;
		req.body.createdBy = user.id;
		req.body.status = "PENDING";
		next();
	},
	getListForYou: async (req, res, next) => {
		const data = await POST.getListForYou();

		res.json({ success: true, data })
	},
	getMyPost: async (req, res, next) => {
		const { user } = res.locals;
		const { includes } = req.query;

		const populateSelect = { created_at: 0, updated_at: 0, ...select.user.public, ...select.category.list };
		const populate = getPopulate(includes, populateSelect);
		const data = await POST.find({ createdBy: user.id }, select.post.get).populate(populate).sort({ created_at: -1 });
		res.json({ success: true, data });
	},
	getYourFavories: async (req, res, next) => {
		const { user } = res.locals;
		const data = await FAVORITE.getPostFavoritesByUser(user._id);
		res.json({ success: true, data });
	}
};
