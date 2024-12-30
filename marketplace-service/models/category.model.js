const { SCHEMA_OPTION, ignoreModel } = require("../utils/constaints");

const mongoose = require("mongoose");
const { AdvancedSchemaInfoSchema, BasicInfoSchema, ImageInfoSchema } = require("./schema");
const { Schema } = mongoose;

const advanceValidate = ({ value, model, body }) => {
	if (!value instanceof Array) {
		throw new Error("ADVANCE_SCHEMA_INFO_NOT_VALID");
	}

	for (let index = 0; index < value.length; index++) {
		const currentOption = value[index];


		if (!currentOption.title) {
			throw new Error("INVALID_TITLE_OPTION");
		}

		if (!currentOption.fields.length) {
			throw new Error("INVALID_FIELDS_OPTION");
		}

		for (let indexField = 0; indexField < currentOption.fields.length; indexField++) {
			const currentField = currentOption.fields[indexField];

			if (!currentField.fieldName) {
				throw new Error("FIELD_NAME_MISSED");
			}

			if (currentField.fieldType == "OPTION") {
				if (currentField.option.Enum.length < 2) {
					throw new Error("OPTION_ENUM_INVALID");
				}
			}
		}
	}

	return true;
};

const basicInfoValidate = ({ value, model, body }) => {
	if (!value) {
		throw new Error("BASIC_INFO_NOT_REQUIRED");
	}

	if (!value.min_price) {
		throw new Error("MIN_PRICE_NOT_REQUIRED");
	}

	if (!value.max_price) {
		throw new Error("MAX_PRICE_NOT_REQUIRED");
	}

	if (value.max_price < value.min_price) {
		throw new Error("MIN_PRICE_GREATER_THAN_MAX_PRICE");
	}


	return true;
}


const imageInfoValidate = ({ value, model, body }) => {
	if (!value) {
		throw new Error("IMAGE_INFO_NOT_REQUIRED");
	}
	if (!value.min) {
		throw new Error("MIN_NOT_REQUIRED");
	}

	if (!value.max) {
		throw new Error("MAX_NOT_REQUIRED");
	}

	if (value.max < value.min) {
		throw new Error("MIN_GREATER_MAX");
	}

	return true;
}

const categorySchema = new Schema(
	{
		name: {
			type: String,
			default: "",
			required: true,
			validateFn: async ({ value, model, body }) => {
				const existed = await model.findOne({ name: value });

				if (existed && body._id != existed._id) {
					throw new Error("CATEGORY_NAME_EXISTED");
				}

				return !!value;
			},
			hasUpdate: true
		},
		parent: {
			type: String,
			ref: "CATEGORY",
			default: "ROOT",
			required: true,
			validateFn: async ({ value, model }) => {
				if (value === "ROOT") return true;
				else if (value.length === 24) {
					const data = await model.findOne({ _id: value });
					return !!data;
				}

				return false;
			},
			description: "ID of parent, default root",
			hasUpdate: true
		},
		icon: {
			type: String,
			default: "",
			required: true,
			description: "If create upload File.",
			hasUpdate: true
		},
		basicInfo: {
			type: BasicInfoSchema,
			required: true,
			hasUpdate: true,
			validateFn: basicInfoValidate,
		},
		imageInfo: {
			type: ImageInfoSchema,
			required: true,
			hasUpdate: true,
			validateFn: imageInfoValidate,
		},
		advancedSchemaInfo: {
			type: [AdvancedSchemaInfoSchema],
			default: [],
			required: true,
			hasUpdate: true,
			validateFn: advanceValidate,
		},
		is_delete: { type: Boolean, default: false }
	},
	SCHEMA_OPTION
);

categorySchema.static({});

categorySchema.method({});

const CATEGORY = mongoose.model("CATEGORY", categorySchema, "CATEGORY");

module.exports = CATEGORY;
