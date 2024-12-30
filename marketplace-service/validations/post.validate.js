const { ATTACHMENT } = require("../models");

module.exports = (req, res, next) => {
	try {
		const { user } = res.locals;
		const { title, description, images } = req.params;

		if (!title || !description) throw new Error("POST_INFO_INVALID");

		const imagesListData = ATTACHMENT.find({
			_id: images,
			post: null,
			createdBy: user._id,
		});

		if (imagesListData.length != images.length) {
			throw new Error("POST_IMAGE_INFO_INVALID");
		}

		res.locals.body = {
			title,
			description,
			createdBy: user._id,
			images: imagesListData,
		};

		next();
	} catch (error) {
		res.json({ success: false, error: error.message });
	}
};
