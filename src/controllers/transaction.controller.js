const { successResponse } = require("../utils/response");
const {
  listAllTransactions,
  getTransaction,
  addTransaction,
  editTransaction,
  removeTransaction,
} = require("../services/transaction.service");

function list(req, res, next) {
  try {
    const data = listAllTransactions(req.user, req.query);
    return successResponse(res, data.transactions, data.meta);
  } catch (error) {
    return next(error);
  }
}

function getById(req, res, next) {
  try {
    const txn = getTransaction(req.user, Number(req.params.id));
    return successResponse(res, txn);
  } catch (error) {
    return next(error);
  }
}

function create(req, res, next) {
  try {
    const txn = addTransaction(req.body, req.user);
    return successResponse(res, txn, null, 201);
  } catch (error) {
    return next(error);
  }
}

function update(req, res, next) {
  try {
    const txn = editTransaction(Number(req.params.id), req.body);
    return successResponse(res, txn);
  } catch (error) {
    return next(error);
  }
}

function remove(req, res, next) {
  try {
    removeTransaction(Number(req.params.id));
    return successResponse(res, { deleted: true });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  list,
  getById,
  create,
  update,
  remove,
};
