const COLORS = {
	success: 32,
	error: 31,
	warn: 33,
	info: 36,
};

const BG_COLORS = {
	success: 42,
	error: 41,
	warn: 43,
	info: 44,
};

module.exports = {
	logger: (message, opt = { variant: "success", break: false }) => {
		let color = COLORS[opt.variant] || COLORS.info;
		let bgColor = BG_COLORS[opt.variant] || BG_COLORS.info;

		console.log(
			`[\x1b[${bgColor}m${opt.variant.toUpperCase()}\x1b[0m]: \x1b[${color}m${message}\x1b[0m${
				opt.break ? "\n" : ""
			}`
		);
	},
};
