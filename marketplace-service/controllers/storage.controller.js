const { unlink } = require("fs");
const { ATTACHMENT } = require("../models");
const { resolve, join, dirname } = require("path");
const sharp = require("sharp");
const { resizeAndWaterMark } = require("../modules/image");

const ATTACHMENT_DIRECTORY_PATH = "/public/uploads/attachments/";

module.exports = {
	uploadHandle: async (req, res, next) => {
		try {
			const { id } = res.locals.user;

			const realPath = "/" + req.file.path.split("\\").join("/");

			const payload = await ATTACHMENT.create({
				realPath,
				createdBy: id
			});

			const path = await resizeAndWaterMark(join(dirname(__dirname), realPath), ATTACHMENT_DIRECTORY_PATH + payload.id + ".jpg");


			await ATTACHMENT.updateOne({ _id: payload.id }, { $set: { realPath: path } });

			payload.realPath = path;

			res.json({
				success: true,
				payload,
				message: "Tải file thành công!"
			});
		} catch (error) {
			res.json({
				success: false,
				message: "Xảy ra lỗi vui lòng thử lại sau!",
				errors: [error.message]
			});
		}
	},
	getInfo: async (req, res, next) => {
		try {
			const { id } = req.params;
			if (id.length != 24) throw new Error("ID_INVALID");

			const data = await ATTACHMENT.findOne({ _id: id }).populate(
				"createdBy",
				{ password: 0, role: 0, is_delete: 0 }
			);

			res.json({ success: true, data });
		} catch (error) {
			res.json({
				success: false,
				message: error.message
			});
		}
	},
	getFile: async (req, res, next) => {
		try {
			const { id } = req.params;

			if (id.length != 24) throw new Error("ID_INVALID");

			const data = await ATTACHMENT.findOne({ _id: id });

			res.sendFile(join(resolve(""), data.realPath)); // have problem
		} catch (error) {
			res.status(418);
			return res.send(error);
		}
	},
	dropFile: async (req, res, next) => {
		try {
			const { id } = req.params;
			const { user } = res.locals;

			if (id.length != 24) throw new Error("ID_INVALID");

			const data = await ATTACHMENT.findOne({
				_id: id,
				createdBy: user.id
			});

			if (!data) throw new Error("NOT_FOUND");

			if (data.post) {
				// ATTACHMENT.updateOne(
				// 	{ _id: id },
				// 	{ $set: { is_delete: true } }
				// );
			} else {

				ATTACHMENT.deleteOne({ _id: id, createdBy: user.id }).exec();

				unlink(join(resolve(""), data.realPath), () => {
				});
			}

			res.json({ success: true, message: "File Deleted" });
		} catch (error) {
			console.log(error);
			res.json({
				success: false,
				message: "Xảy ra lỗi vui lòng thử lại sau!"
			});
		}
	}
};
