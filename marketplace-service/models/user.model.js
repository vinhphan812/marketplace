const { SCHEMA_OPTION, ignoreModel } = require("../utils/constaints");

const mongoose = require("mongoose");
const { ROLE } = require("../utils/role.enum");
const { Schema } = mongoose;

const userSchema = new Schema(
	{
		username: { type: String, required: true },
		password: String,
		email: String,
		phone: String,
		first_name: { type: String, trim: true },
		gender: { type: Boolean, default: true }, // male: true, female: false
		last_name: { type: String, trim: true },
		avatar: { type: String, default: "" },
		address: { type: String, default: "" },
		dob: { type: Date, default: new Date() },
		// current_ranking: {
		// 	type: Schema.Types.ObjectId,
		// 	default: "6220f056e746d247310976e4",
		// 	ref: "RANKING",
		// },
		role: {
			type: String,
			default: ROLE.USER,
			enum: Object.values(ROLE)
		},
		last_access: {
			type: Date,
			default: new Date()
		},
		is_delete: { type: Boolean, default: false },
		credits: { type: Number, default: 0, min: 0 }
	},
	SCHEMA_OPTION
);

userSchema.virtual("fullname").get(function () {
	return [this.last_name, this.first_name].filter(Boolean).join(" ");
});

userSchema.static({
	get: async function (_id) {
		return await this.findOne({ _id }, ignoreModel(["password"]));
	},
	updateUser: async function (_id, $set) {
		await this.updateOne({ _id }, { $set });
		// @ts-ignore
		return this.get(_id);
	},
	getList: async function (page, size, query) {
		const regexQuery = { $regex: `.*${query}.*`, $options: "i" };

		const filter = query
			? {
				$or: [
					{
						$expr: {
							$regexMatch: {
								input: {
									$concat: [
										"$last_name",
										" ",
										"$first_name"
									]
								}, // make a fullname and regex
								regex: `.*${query}.*`,
								options: "i"
							}
						}
					},
					{ first_name: regexQuery },
					{ last_name: regexQuery },
					{ email: regexQuery },
					{ phone: regexQuery },
					{ username: regexQuery }
				]
			}
			: {};

		filter.is_delete = false;

		console.log(filter);

		const data = await this.find(filter, { password: 0 })
			.skip((page - 1) * size)
			.limit(size);
		const count = await this.count(filter);
		return { data, count, totalPages: Math.ceil(count / size) };
	},
	delete: async function (_id) {
		await this.updateOne({ _id }, { $set: { is_delete: true } });
	}
});

userSchema.method({});

const USER = mongoose.model("USER", userSchema, "USER");

module.exports = USER;
