const { Router } = require("express");

const userAdminRoute = require("./user.route");
const { decentralization } = require("../../middlewares/decentralization.middleware");
const { ROLE } = require("../../utils/role.enum");
const { policyData } = require("../controllers/index.controller");
const creditsRoute = require("./credits.route");

const router = Router();

router.use(decentralization(ROLE.ADMIN));

router.use("/credits", creditsRoute);
router.use("/users", userAdminRoute);

router.get("/policy", policyData);

module.exports = router;
