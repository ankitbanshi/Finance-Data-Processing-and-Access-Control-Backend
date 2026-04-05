const { ERROR_CODES } = require("../config/constants");
const { findUserById, listUsers, updateUser, deleteUser } = require("../models/user.model");
const { parsePagination, buildMeta } = require("../utils/pagination");
const AppError = require("../utils/appError");

function getUsers(query) {
  const pageConfig = parsePagination(query);
  const { rows, total } = listUsers({
    role: query.role,
    status: query.status,
    limit: pageConfig.limit,
    offset: pageConfig.offset,
  });

  return {
    users: rows,
    meta: buildMeta(pageConfig.page, pageConfig.limit, total),
  };
}

function getUserById(id) {
  const user = findUserById(id);
  if (!user) {
    throw new AppError(404, ERROR_CODES.NOT_FOUND, "User not found");
  }
  return user;
}

function patchUser(id, updates) {
  const existing = findUserById(id);
  if (!existing) {
    throw new AppError(404, ERROR_CODES.NOT_FOUND, "User not found");
  }

  return updateUser(id, updates);
}

function removeUser(id) {
  const existing = findUserById(id);
  if (!existing) {
    throw new AppError(404, ERROR_CODES.NOT_FOUND, "User not found");
  }

  deleteUser(id);
}

module.exports = {
  getUsers,
  getUserById,
  patchUser,
  removeUser,
};
