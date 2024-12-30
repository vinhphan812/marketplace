const { USER } = require("../models/");
const JWTStrategy = require("../modules/jwt");

module.exports = async (req, res, next) => {
	//read authorization from headers of request
	const { authorization } = req.headers;

	try {
		if (!authorization) {
			throw new Error("AUTHENTICATION_NOT_AVAILABLE");
		}

		const decoded = JWTStrategy.verify(req.headers.authorization);

		const user = await USER.get(decoded.userId);

		if (!user) {
			throw new Error("USER_NOT_VALID");
		}

		// Save Last Access For Call API used Data
		USER.updateOne({ _id: user.id }, {
			$set: {
				last_access: new Date()
			}
		}).exec();

		res.locals.user = user;
		res.locals.userId = decoded.userId;

		next();
	} catch (e) {
		res.status(401);
		return res.json({
			success: false,
			message: e.message || "FAIL_AUTHENTICATION",
		});
	}
};
