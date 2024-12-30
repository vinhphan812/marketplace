const { Router } = require("express");
const router = Router();
const ctrler = require("../controllers/user.controller");
const IdValidation = require("../../validations/id.validate");
const { createUser } = require("../../validations/user.validate");

router.get("/types", ctrler.getTypes);

router.get("/", ctrler.getUsers);

router.post("/create", createUser, ctrler.createUser);

router.get("/:id", IdValidation, ctrler.getUserById);

router.delete("/:id", ctrler.deleteUser);

module.exports = router;
