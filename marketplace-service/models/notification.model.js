const { SCHEMA_OPTION, ignoreModel, NOTIFICATION_TYPE } = require("../utils/constaints");

const mongoose = require("mongoose");
const { Schema } = mongoose;

const notificationSchema = new Schema({
	title: { type: String, default: "" },
	description: { type: String, default: "" },
	user: { type: Schema.Types.ObjectId, ref: "USER" },
	type: { type: String, default: NOTIFICATION_TYPE.ACCOUNT, enum: Object.keys(NOTIFICATION_TYPE) },
	is_seen: { type: Boolean, default: false },
	is_delete: { type: Boolean, default: false },
	url: { type: String, default: "/" }
}, SCHEMA_OPTION);

notificationSchema.static({
	getSync: function (user, size = 10) {
		return this.find({ user, is_delete: false }).limit(size).sort({ created_at: -1 });
	},

	getCountNotSeen: function (user) {
		return this.count({ user, is_seen: false, is_delete: false });
	}, getTotalByType: async function (user) {

		const data = await this.aggregate([{
			$match: {
				user: new mongoose.Types.ObjectId(user)
			}
		}, {
			$group: {
				_id: "$type", total: { $sum: 1 }
			}
		}]).exec();

		return data.reduce((r, e) => {
			r[e._id] = e.total;
			return r;
		}, {});
	}
});

notificationSchema.method({});

const NOTIFICATION = mongoose.model("NOTIFICATION", notificationSchema, "NOTIFICATION");

module.exports = NOTIFICATION;
