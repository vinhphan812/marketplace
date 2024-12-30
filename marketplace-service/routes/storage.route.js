const { Router } = require("express");
const router = new Router();
const { upload } = require("../configs/upload");
const ctrler = require("../controllers/storage.controller");

router.post("/", upload("temp").single("attachment"), ctrler.uploadHandle);

router.get("/:id", ctrler.getInfo);
router.delete("/:id", ctrler.dropFile);

router.get("/:id/attachment", ctrler.getFile);

// Concept => Flow (Basic) => Business Flow (Advance) => Have Problem => Research + Fix => DONE
// phải đẩy được cái file lên máy chủ

// user gửi yêu cầu có body là form-data chứ file => ArrayBit16
// Thư viện sẽ lưu lại thành file => đường dẫn tới file đó

module.exports = router;
