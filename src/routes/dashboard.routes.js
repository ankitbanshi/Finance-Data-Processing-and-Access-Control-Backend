const express = require("express");
const auth = require("../middleware/auth");
const allowRoles = require("../middleware/rbac");
const { ROLES } = require("../config/constants");
const { summary, categories, recent, trends, insights } = require("../controllers/dashboard.controller");

const router = express.Router();

router.use(auth, allowRoles(ROLES.VIEWER, ROLES.ANALYST, ROLES.ADMIN));

router.get("/summary", summary);
router.get("/categories", categories);
router.get("/recent", recent);
router.get("/trends", trends);
router.get("/insights", insights);

module.exports = router;
