const { logger } = require("./index");
const { APP_NAME } = process.env;

const message = {
	sign_up_success_title: "Tài khoản của bạn đã được tạo thành công!",
	update_role_title: "Tài khoản của bạn vừa cấp quyền {role}",
	update_role_content: "Tài khoản của bạn vừa được {username} cấp quyền {role}",
	sign_up_success_content: `{username} đã được tạo thành công! Thỏa sức mua sắm cùng ${APP_NAME}!`,
	post_wait_approve_title: `Tin đăng "{title}" đã được tạo thành công!`,
	post_wait_approve_content: `Tin đăng về "{title}" của bạn sẽ được duyệt trong thời gian sớm nhất.`,
	post_approved_title: `Tin đăng "{title}" của bạn đã được duyệt`,
	post_approved_content: `Giờ đây mọi người sẽ xem được tin đăng "{title}" của bạn`,
	post_denied_title: `Tin đăng "{title}" của bạn đã bị từ chối`,
	post_denied_content: `Bị từ chối vì lý do: "{reason}"`,
	post_wait_approve_then_denied_title: `Tin đăng "{title}" đang được kiểm duyệt lại`,
	post_wait_approve_then_denied_content: `Tin đăng mà bạn chỉnh sửa đang kiểm duyệt lại, quá trình này có thể mất đến 24h`,

	get: function (key, obj) {
		let text = this[key];
		if (!text) {
			logger("MESSAGE_TERM_NOT_FOUND_KEY=" + key, { variant: "error" });
			return key;
		}

		const matches = [...text.matchAll(/(?<={)(.*?)(?=})/g)];
		if (matches.length > 0) {
			for (const match of matches) {
				text = text.replace(`{${match[0]}}`, obj[match[0]] || "");
			}
		}
		return text;
	}
};

module.exports = {
	message
};
