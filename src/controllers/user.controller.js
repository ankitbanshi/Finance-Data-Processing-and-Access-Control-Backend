const { successResponse } = require("../utils/response");
const { getUsers, getUserById, patchUser, removeUser } = require("../services/user.service");

function list(req, res, next) {
  try {
    const data = getUsers(req.query);
    return successResponse(res, data.users, data.meta);
  } catch (error) {
    return next(error);
  }
}

function getById(req, res, next) {
  try {
    const user = getUserById(Number(req.params.id));
    return successResponse(res, user);
  } catch (error) {
    return next(error);
  }
}

function update(req, res, next) {
  try {
    const user = patchUser(Number(req.params.id), req.body);
    return successResponse(res, user);
  } catch (error) {
    return next(error);
  }
}

function updateStatus(req, res, next) {
  try {
    const user = patchUser(Number(req.params.id), { status: req.body.status });
    return successResponse(res, user);
  } catch (error) {
    return next(error);
  }
}

function remove(req, res, next) {
  try {
    removeUser(Number(req.params.id));
    return successResponse(res, { deleted: true });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  list,
  getById,
  update,
  updateStatus,
  remove,
};
