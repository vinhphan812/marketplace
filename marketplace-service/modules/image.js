const sharp = require("sharp");
const { join, dirname } = require("path");
const { unlinkSync } = require("fs");
const { randomUUID } = require("crypto");


const transparent = {
	r: 0, g: 0, b: 0, alpha: 0
};

const blue_color = { r: 25, g: 118, b: 210, alpha: 0.7 };

module.exports = {
	resizeAndWaterMark: async (path, output) => {
		const tempPath = `/public/uploads/resize/${ randomUUID().toString() }.jpg`;

		const label = await sharp(Buffer.from(`<svg width="500" height="48">
          <rect x="0" y="0" width="100%" height="100%" fill="#fff0" />
          <text x="50%" y="50%" text-anchor="middle" dy="0.25em" style="font: bold 48px sans-serif;" fill="#eeeb">
               <tspan font-weight="bold">Amazin</tspan><tspan text-decoration="underline">Place</tspan>
          </text>
     </svg>`)).rotate(38, { background: transparent }).toBuffer();

		const shape = await sharp({
			create: {
				width: 1280,
				height: 720,
				channels: 3, // 3 for RGB color space
				background: "#aaa"
			}
		}).composite([{
			input: await sharp(path).resize({
				width: 1280,
				height: 720,
				fit: sharp.fit.contain,
				background: "#aaa"
			}).composite([{ input: label, gravity: "center", blend: "over" }]).toBuffer()
		}]).toFormat("jpg").toFile(join(dirname(__dirname), output));

		unlinkSync(path);

		return output;
	}
};