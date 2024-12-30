const { logger } = require("../utils/logger");

module.exports.ErrorHandle = () => {
	logger("Initialization Error Handle");
	return function (err, req, res, next) {
		// set locals, only providing error in development
		res.locals.message = err.message;
		res.locals.error = req.app.get("env") === "development" ? err : {};

		logger(err, { variant: "error" });

		// render the error page
		res.status(err.status || 403);
		res.json({ success: false, message: err.message || "NOT FOUND" });
	};
};
