const { USER, NOTIFICATION } = require("../models");

const md5 = require("md5");
const { ROLE } = require("../utils/role.enum");
const NotificationFactory = require("../modules/notification");

module.exports = {
	getMe: async (req, res, next) => {
		const { user } = res.locals;

		res.json({ success: true, data: user });
	},
	updateMe: async (req, res, next) => {
		try {
			const { id } = req.params;

			const currentUser = res.locals.user;
			const { password, role, ...user } = req.body;

			// IF ROLE ADMIN ALLOW CHANGE, USER MATCH WITH USER ID
			if (currentUser.role != ROLE.ADMIN && currentUser.id != id) {
				return res.json({
					success: false,
					data: "PREMISSION_DENIED"
				});
			}

			if (currentUser.role == ROLE.ADMIN) {
				user.role = role;
				const userChange = await USER.get(id);
				if (userChange.role != role) {
					NotificationFactory.updateNewRole({ username: currentUser.username, id: id, role });
				}
			}


			const updateUser = await USER.updateUser(id, user);

			res.json({
				success: true,
				data: { user: updateUser, message: "UPDATE_USER_SUCCESS" }
			});
		} catch (e) {
			res.json({ success: false, message: e.message });
		}
	},
	changePassword: async (req, res, next) => {
		const { id } = req.params;
		const { current_password, new_password } = req.body;
		const currentUser = res.locals.user;

		if (currentUser.role != ROLE.ADMIN && currentUser.id != id) {
			return res.json({
				success: false,
				data: "PREMISSION_DENIED"
			});
		}

		const userData = await USER.findOne({ _id: id });

		if (
			currentUser.role != ROLE.ADMIN &&
			currentUser.password != md5(current_password)
		) {
			return res.json({
				success: false,
				message: "CURRENT_PASSWORD_INCORRECT"
			});
		}

		await USER.updateUser(userData.id, {
			password: md5(new_password)
		});

		res.json({
			success: true,
			message: "CHANGE_PASSWORD_SUCCESS"
		});
	},
	historyPost: async (req, res, next) => {
	},

	getPhone: async (req, res, next) => {
		const { _id } = req.body;

		if (!_id || _id.length != 24) {
			return res.json({ success: false, message: "ID_INVALID" });
		}

		const data = await USER.findOne({ _id }, { phone: 1 });

		res.json({ success: true, data })
	}
};
