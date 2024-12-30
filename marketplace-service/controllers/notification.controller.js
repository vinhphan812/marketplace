const { NOTIFICATION } = require("../models");
const { NOTIFICATION_TYPE } = require("../utils/constaints");
const NotificationFactory = require("../modules/notification");

module.exports = {
	getNotify: async (req, res, next) => {
		try {
			const { user } = res.locals;

			// NOTIFICATION.create({
			// 	title: "Bạn đã lấy thông báo",
			// 	description:
			// 		"Thông báo này được tạo khi bạn lấy danh sách thông báo",
			// 	user: "651bff8287ba19c1e553cbbb",
			// });

			const data = await NOTIFICATION.getSync(user.id);

			res.json({ success: true, data });
		} catch (error) {
			res.json({ success: false, message: error.message });
		}
	},
	getCount: async (req, res, next) => {
		try {
			const { user } = res.locals;

			const count = await NOTIFICATION.getCountNotSeen(user.id);

			res.json({ success: true, data: { count } });
		} catch (error) {
			res.json({ success: false, message: error.message });
		}
	},

	seenNotify: async (req, res, next) => {
		const { _id } = req.body;

		await NOTIFICATION.updateMany({ _id }, { $set: { is_seen: true } });
		res.json({ success: true, message: "SEEN_NOTIFICATION_SUCCESS" });
	},
	seenAllNotify: async (req, res, next) => {
		const { user } = res.locals;
		await NOTIFICATION.updateMany({ user: user.id }, { $set: { is_seen: true } });
		res.json({ success: true, message: "SEEN_NOTIFICATION_SUCCESS" });
	},
	getCategoryNotification: async (req, res, next) => {
		res.json({ success: true, data: Object.keys(NOTIFICATION_TYPE) });
	},
	totalByType: async (req, res, next) => {
		const { user } = res.locals;

		try {
			const data = await NOTIFICATION.getTotalByType(user.id);

			res.json({ success: true, data });
		} catch (e) {
			res.json({ success: false, message: e.message });
		}
	}
};
