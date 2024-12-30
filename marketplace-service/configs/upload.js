const multer = require("multer");
var crypto = require('crypto')

const PUBLIC_PATH = "./public/uploads/";

const storage = (base = PUBLIC_PATH) => {
	return multer.diskStorage({
		destination: function (req, file, cb) {
			cb(null, base);
		},
		filename: function (req, file, cb) {
			const extension = file.originalname.replace(/(.*)(?<=\.)/, "");

			crypto.randomBytes(16, function (err, raw) {
				cb(err, err ? undefined : raw.toString('hex').concat("." + extension))
			})
		}
		// filename: function (req, file, cb) {
		// 	cb(null, file.originalname);
		// },
	});
};

module.exports = {
	upload: (base) => multer({ storage: storage(PUBLIC_PATH + base) }),
};
