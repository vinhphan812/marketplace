const mongoose = require("mongoose");
const { Schema } = mongoose;
/**
 * This schema using in category form config for create Post
 */

const StyleField = Schema({
     col: { type: Number, enum: [3, 4, 6, 12], default: 12 }
});

const FieldOption = Schema({
     Enum: { type: [String], default: [] },
     textType: { type: String, default: "TEXT", enum: ["TEXT", "NUMBER"] },
     referenceName: { type: String, default: "", },
     isReference: { type: Boolean, default: false },
     reference: { type: Schema.Types.Mixed, default: {} },
     isRequired: { type: Boolean, default: false },
     isRequiredWithField: { type: Boolean, default: false },
     requiredFieldName: { type: String, default: "" },
     requiredOptions: { type: Object, default: {} },
     depends: { type: Schema.Types.Mixed, default: {} }
}, { minimize: false });

const FieldSchema = Schema({
     fieldName: { type: String, default: "", required: true, hasUpdate: true, validateFn: ({ value, model, body }) => { }, },
     labelName: { type: String },
     fieldType: { type: String, default: "TEXT", enum: ["TEXT", "OPTION", "YEAR", "DROPDOWN"] },
     option: { type: FieldOption, default: {} },
     style: { type: StyleField }
}, { minimize: false });

const AdvancedSchemaInfoSchema = Schema({
     title: { type: String, default: "" },
     fields: { type: [FieldSchema], default: [] }
}, { minimize: false });

const BasicInfoSchema = Schema({
     min_price: { type: Number, default: 10000 },
     max_price: { type: Number, default: 100000000000 }
}, { minimize: false });

const ImageInfoSchema = Schema({
     min: { type: Number, default: 1 },
     max: { type: Number, default: 10 }
})

module.exports = { AdvancedSchemaInfoSchema, BasicInfoSchema, ImageInfoSchema };  
