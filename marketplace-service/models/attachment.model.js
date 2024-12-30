const { SCHEMA_OPTION, ignoreModel } = require("../utils/constaints");

const mongoose = require("mongoose");
const { Schema } = mongoose;

const attachmentSchema = new Schema(
	{
		realPath: { type: String, default: "" },
		post: { type: Schema.Types.ObjectId, ref: "POST" },
		createdBy: { type: Schema.Types.ObjectId, ref: "USER" },
		is_delete: { type: Boolean, default: false },
	},
	SCHEMA_OPTION
);

attachmentSchema.static({
	updatePostIds: function (ids, post) {
		return this.updateMany({ _id: ids }, { $set: { post } });
	},
});

attachmentSchema.method({
	updatePostId: async function (post) {
		this.update({ post });
	},
});

const ATTACHMENT = mongoose.model("ATTACHMENT", attachmentSchema, "ATTACHMENT");

module.exports = ATTACHMENT;
