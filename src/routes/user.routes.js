const express = require("express");
const auth = require("../middleware/auth");
const allowRoles = require("../middleware/rbac");
const validate = require("../middleware/validate");
const { ROLES } = require("../config/constants");
const {
  userIdParamSchema,
  updateUserSchema,
  updateUserStatusSchema,
  userListQuerySchema,
} = require("../schemas/user.schema");
const { list, getById, update, updateStatus, remove } = require("../controllers/user.controller");

const router = express.Router();

router.use(auth, allowRoles(ROLES.ADMIN));

router.get("/", validate(userListQuerySchema), list);
router.get("/:id", validate(userIdParamSchema), getById);
router.patch("/:id", validate(updateUserSchema), update);
router.patch("/:id/status", validate(updateUserStatusSchema), updateStatus);
router.delete("/:id", validate(userIdParamSchema), remove);

module.exports = router;
