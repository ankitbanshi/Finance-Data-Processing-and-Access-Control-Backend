const express = require("express");
const auth = require("../middleware/auth");
const allowRoles = require("../middleware/rbac");
const validate = require("../middleware/validate");
const { ROLES } = require("../config/constants");
const {
  transactionIdParamSchema,
  createTransactionSchema,
  updateTransactionSchema,
  listTransactionQuerySchema,
} = require("../schemas/transaction.schema");
const { list, getById, create, update, remove } = require("../controllers/transaction.controller");

const router = express.Router();

router.use(auth);

router.get("/", validate(listTransactionQuerySchema), list);
router.get("/:id", validate(transactionIdParamSchema), getById);
router.post("/", allowRoles(ROLES.ADMIN), validate(createTransactionSchema), create);
router.put("/:id", allowRoles(ROLES.ADMIN), validate(updateTransactionSchema), update);
router.delete("/:id", allowRoles(ROLES.ADMIN), validate(transactionIdParamSchema), remove);

module.exports = router;
