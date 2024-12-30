const { Router } = require("express");

const ctrler = require("../controllers/user.controller");
const idValidate = require("../validations/id.validate");

const router = Router();

// API FOR USER
//{host}/api/users/

router.route("/me").get(ctrler.getMe);

router.put("/:id", idValidate, ctrler.updateMe);

router.post("/:id/change-password", ctrler.changePassword);

router.post("/history-post", ctrler.historyPost);

router.post("/phone", ctrler.getPhone);

module.exports = router;
