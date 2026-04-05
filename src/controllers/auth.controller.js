const { successResponse } = require("../utils/response");
const { registerUser, loginUser } = require("../services/auth.service");

async function register(req, res, next) {
  try {
    const user = await registerUser(req.body);
    return successResponse(res, user, null, 201);
  } catch (error) {
    return next(error);
  }
}

async function login(req, res, next) {
  try {
    const data = await loginUser(req.body);
    return successResponse(res, data);
  } catch (error) {
    return next(error);
  }
}

function me(req, res) {
  return successResponse(res, req.user);
}

module.exports = {
  register,
  login,
  me,
};
