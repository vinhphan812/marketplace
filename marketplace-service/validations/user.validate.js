const { USER } = require("../models");
const { ROLE } = require("../utils/role.enum");

module.exports = {
	createUser: async (req, res, next) => {
		const {
			address,
			username,
			password,
			first_name,
			last_name,
			email,
			phone,
			role,
		} = req.body;

		if (
			!username ||
			!password ||
			!first_name ||
			!last_name ||
			!email ||
			!phone ||
			!role ||
			!address
		)
			return res.json({ success: false, message: "INVALID_INFO" });

		const emailRegistedCheck = await USER.findOne({ email });
		const phoneRegistedCheck = await USER.findOne({ phone });
		const userRegistedCheck = await USER.findOne({ username });

		if (emailRegistedCheck)
			return res.json({ sucess: false, message: "EMAIL_REGISTED" });
		if (phoneRegistedCheck)
			return res.json({ sucess: false, message: "PHONE_REGISTED" });
		if (userRegistedCheck)
			return res.json({ sucess: false, message: "USER_REGISTED" });

		if (!Object.keys(ROLE).includes(role)) {
			return res.json({ success: false, message: "ROLE_INVALID" });
		}

		res.locals.body = {
			address,
			username,
			password,
			first_name,
			last_name,
			email,
			phone,
			role,
		};

		next();
	},
};
