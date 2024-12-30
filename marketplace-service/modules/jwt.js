const jwt = require("jsonwebtoken");

const { SECRET_KEY } = process.env;

module.exports = class JWTStrategy {
	/**
	 * create JWT from user model
	 * @param {Object} user - user model data
	 */
	static sign(user) {
		return jwt.sign(
			{
				userId: user.id,
				role: user.role,
				exp: Math.floor(Date.now() / 1000) + 60 * 60 * 24,
			},
			SECRET_KEY
		);
	}
	/**
	 * Verify access_token from user send to service
	 * @param {*} access_token - this is a user verification code
	 */
	static verify(access_token) {
		// Bearer <token> remove Bearer. Result only token
		access_token = access_token.replace("Bearer ", "");

		const data = jwt.verify(access_token, SECRET_KEY);
		return data;
	}
};
