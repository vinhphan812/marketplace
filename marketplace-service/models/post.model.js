const { SCHEMA_OPTION, ignoreModel } = require("../utils/constaints");

const mongoose = require("mongoose");
const User = require("./user.model");
const ATTACHMENT = require("./attachment.model");
const CATEGORY = require("./category.model");
const { select } = require("./select");
const { Schema } = mongoose;

const postSchema = new Schema(
	{
		title: {
			type: String,
			default: "",
			required: true,
			hasUpdate: true,
			validateFn: async ({ value, model, body }) => {
				const existed = await model.findOne({ title: value });

				if (existed && body._id != existed._id) {
					throw new Error("TITLE_POST_EXISTED");
				}

				return !!value;
			}
		},
		description: {
			type: String,
			default: "",
			required: true,
			hasUpdate: true,
			validateFn: async ({ value, model, body }) => {
				const existed = await model.findOne({ description: value });

				if (existed && body._id != existed._id) {
					throw new Error("DESCRIPTIOn_POST_EXISTED");
				}

				return !!value;
			}
		},
		createdBy: {
			type: Schema.Types.ObjectId,
			ref: "USER",
			required: true,
			validateFn: async ({ value, model, body }) => {
				if (value.length != 24) throw new Error("ID_INVALID");
				const user = await User.findOne({ _id: value });

				if (!user) {
					throw new Error("USER_NOT_EXISTED");
				}

				return !!value
			}
		},
		expires: {
			type: Date,
			default: new Date(Date.now() + 100000),
		},
		view: { type: Number, default: 0 },
		price: { type: Number, default: 1000, minimum: 1000, required: true, hasUpdate: true },
		status: {
			type: String,
			enum: ["PENDING", "APPROVED", "DENIED"],
			default: "PENDING",
		},
		images: {
			type: [Schema.Types.ObjectId],
			ref: "ATTACHMENT",
			default: [],
			required: true,
			hasUpdate: true,
			validateFn: async ({ value, model, body }) => {
				if (!value instanceof Array) throw new Error("IMAGES_FIELDS_NOT_VALID");
				const data = await ATTACHMENT.find({ _id: value });

				if (data.length != value.length) throw new Error("IMAGE_INVALID");

				return true;
			}
		},
		address: {
			type: String,
			required: true,
			hasUpdate: true,
			validateFn: ({ value, model, body }) => { return value.split(", ").length == 4 }
		},
		category: {
			type: Schema.ObjectId, ref: "CATEGORY", required: true, hasUpdate: true, validateFn: async ({ value, model, body }) => {
				if (value.length != 24) throw new Error("ID_INVALID");

				const category = await CATEGORY.findOne({ _id: value });

				return !!category;
			}
		},
		advanceInfo: {
			type: Schema.Types.Mixed,
			default: {},
			required: true,
			hasUpdate: true,
			validateFn: ({ value, model, body }) => {
				// const 
				return true;
			}
		},
		is_delete: { type: Boolean, default: false },
		reason: { type: String, default: "" },
		days: { type: Number, default: 30, min: 1, max: 365 },
		topDays: { type: Number, default: 0, min: 0, max: 365 },
		creditsCharged: { type: Number, default: 0 },
		creditsTop: { type: Boolean, default: false },
		approvedDate: { type: Date }
	},
	SCHEMA_OPTION
);

postSchema.static({
	getList: async function ({
		is_delete = false,
		size = 10,
		page = 0,
		filterObj,
	}) {
		const filter = query
			? {
				is_delete,
			}
			: {};

		const data = await this.find(filter)
			.skip(page * size)
			.limit(size);
		const count = await this.count(filter);
		return { data, count, totalPages: Math.ceil(count / size) };
	},
	getListForYou: async function () {
		return this.find({
			approvedDate: {
				$exists: true
			},
		}, select.post.get).sort({ approvedDate: -1 }).limit(24).populate(["images", "createdBy", "category"]);
	},
});

postSchema.method({});

const POST = mongoose.model("POST", postSchema, "POST");

module.exports = POST;
