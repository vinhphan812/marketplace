const { NOTIFICATION } = require("../models");
const { message } = require("../utils/message_term");
const { NOTIFICATION_TYPE } = require("../utils/constaints");
const { logger } = require("../utils");

module.exports = class NotificationFactory {
	static async notify({ user, title, description, url, type }) {
		if (!user || !title || !description || !url)
			throw new Error("CREATE_NOTIFICATION_INVALID");

		await NOTIFICATION.create({ user, title, description, url, type });

		logger("NOTIFICATION_CREATED", { variant: "success" });

	}

	static createNewUser(user) {
		return this.notify({
			user: user.id,
			url: "/profile/view",
			title: message.sign_up_success_title,
			description: message.get("sign_up_success_content", user),
			type: NOTIFICATION_TYPE.ACCOUNT
		});
	}

	static updateNewRole(user) {
		this.notify({
			user: user.id,
			url: "#",
			title: message.get("update_role_title", user),
			description: message.get("update_role_content", user)
		});
	}

	static postWaitApprove(user, postData) {
		this.notify({
			user: user.id,
			url: "/posts/" + postData.id,
			title: message.get("post_wait_approve_title", postData),
			description: message.get("post_wait_approve_content", postData),
			type: "POST"
		})
	}

	static approvedNotify(user, postData) {
		this.notify({
			user: user,
			url: "/posts/" + postData.id,
			title: message.get("post_approved_title", postData),
			description: message.get("post_approved_content", postData),
			type: "POST"
		})
	}

	static deniedNotify(user, postData, reason) {
		this.notify({
			user: user,
			url: "/posts/" + postData.id,
			title: message.get("post_denied_title", postData),
			description: message.get("post_denied_content", { reason }),
			type: "POST"
		})
	}

	static postWaitApproveThenDenied(user, postData) {
		this.notify({
			user: user,
			url: "/posts/" + postData.id,
			title: message.get("post_wait_approve_then_denied_title", postData),
			description: message.get("post_wait_approve_then_denied_content", postData),
			type: "POST"
		})
	}
};
