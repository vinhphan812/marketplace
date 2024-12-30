const USER = require("./user.model");
const POST = require("./post.model");
const COMMENT = require("./comment.model");
const NOTIFICATION = require("./notification.model");
const ATTACHMENT = require("./attachment.model");
const CATEGORY = require("./category.model");
const FAVORITE = require("./favorite.model");
const { select } = require("./select");

module.exports = {
	USER,
	POST,
	COMMENT,
	NOTIFICATION,
	ATTACHMENT,
	CATEGORY,
	FAVORITE, select
};
