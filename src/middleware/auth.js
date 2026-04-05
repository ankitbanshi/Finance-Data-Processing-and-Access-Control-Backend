const jwt = require("jsonwebtoken");
const { ERROR_CODES, USER_STATUS } = require("../config/constants");
const { findUserById } = require("../models/user.model");
const AppError = require("../utils/appError");

function auth(req, _res, next) {
  const authHeader = req.headers.authorization;
  const token = authHeader && authHeader.startsWith("Bearer ") ? authHeader.slice(7) : null;

  if (!token) {
    return next(new AppError(401, ERROR_CODES.UNAUTHORIZED, "Missing authentication token"));
  }

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    const user = findUserById(payload.sub);

    if (!user) {
      return next(new AppError(401, ERROR_CODES.UNAUTHORIZED, "Invalid token user"));
    }

    if (user.status !== USER_STATUS.ACTIVE) {
      return next(new AppError(403, ERROR_CODES.FORBIDDEN, "User account is inactive"));
    }

    req.user = user;
    return next();
  } catch (_error) {
    return next(new AppError(401, ERROR_CODES.UNAUTHORIZED, "Invalid or expired token"));
  }
}

module.exports = auth;
