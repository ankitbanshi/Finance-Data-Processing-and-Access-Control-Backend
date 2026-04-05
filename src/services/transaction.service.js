const { ROLES, ERROR_CODES } = require("../config/constants");
const {
  createTransaction,
  getTransactionById,
  listTransactions,
  updateTransaction,
  softDeleteTransaction,
} = require("../models/transaction.model");
const { findUserById } = require("../models/user.model");
const { parsePagination, buildMeta } = require("../utils/pagination");
const AppError = require("../utils/appError");

function getScopeUserId(user) {
  return user.role === ROLES.VIEWER ? user.id : null;
}

function listAllTransactions(currentUser, query) {
  const pageConfig = parsePagination(query);
  const scopeUserId = getScopeUserId(currentUser);

  const { rows, total } = listTransactions(
    {
      userId: scopeUserId,
      type: query.type,
      category: query.category,
      from: query.from,
      to: query.to,
      search: query.search,
      sort: query.sort,
      order: query.order,
    },
    pageConfig,
  );

  return {
    transactions: rows,
    meta: buildMeta(pageConfig.page, pageConfig.limit, total),
  };
}

function getTransaction(currentUser, id) {
  const txn = getTransactionById(id);
  if (!txn) {
    throw new AppError(404, ERROR_CODES.NOT_FOUND, "Transaction not found");
  }

  if (currentUser.role === ROLES.VIEWER && txn.user_id !== currentUser.id) {
    throw new AppError(403, ERROR_CODES.FORBIDDEN, "Cannot access this transaction");
  }

  return txn;
}

function addTransaction(payload, currentUser) {
  const targetUserId = payload.user_id || currentUser.id;
  const user = findUserById(targetUserId);
  if (!user) {
    throw new AppError(404, ERROR_CODES.NOT_FOUND, "Target user not found");
  }

  return createTransaction({
    user_id: targetUserId,
    amount: payload.amount,
    type: payload.type,
    category: payload.category,
    date: payload.date,
    notes: payload.notes,
  });
}

function editTransaction(id, payload) {
  const existing = getTransactionById(id);
  if (!existing) {
    throw new AppError(404, ERROR_CODES.NOT_FOUND, "Transaction not found");
  }

  const updated = updateTransaction(id, payload);
  if (!updated) {
    throw new AppError(404, ERROR_CODES.NOT_FOUND, "Transaction not found");
  }

  return updated;
}

function removeTransaction(id) {
  const result = softDeleteTransaction(id);
  if (result.changes === 0) {
    throw new AppError(404, ERROR_CODES.NOT_FOUND, "Transaction not found");
  }
}

module.exports = {
  listAllTransactions,
  getTransaction,
  addTransaction,
  editTransaction,
  removeTransaction,
};
