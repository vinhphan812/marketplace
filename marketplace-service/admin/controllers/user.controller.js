const { USER } = require("../../models");
const { ROLE } = require("../../utils/role.enum");
const NotificationFactory = require("../../modules/notification");

module.exports = {
	getTypes: (req, res, next) => {
		res.json({ success: true, data: Object.values(ROLE) });
	},
	getUsers: async (req, res, next) => {
		const { page, size, query } = req.query;
		const data = await USER.getList(
			page > 0 ? page : 1,
			size || 10,
			query
		);
		res.json({ success: true, data });
	},
	getUserById: async (req, res, next) => {
		const { id } = req.params;

		const data = await USER.get(id);

		res.json({ success: true, data });
	},
	deleteUser: async (req, res, next) => {
		const { id } = req.params;

		await USER.delete(id);
		res.json({ success: true, message: "DELETED_USER_SUCCESS" });
	},
	createUser: async (req, res, next) => {
		const { body } = res.locals;
		const user = await USER.create(body);

		await NotificationFactory.createNewUser(user);

		res.json({ success: true, message: "USER_CREATED_SUCCESSFUL" });
	}
};
