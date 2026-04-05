const { ERROR_CODES } = require("../config/constants");
const AppError = require("../utils/appError");

function allowRoles(...roles) {
  return (req, _res, next) => {
    if (!req.user) {
      return next(new AppError(401, ERROR_CODES.UNAUTHORIZED, "Authentication required"));
    }

    if (!roles.includes(req.user.role)) {
      return next(new AppError(403, ERROR_CODES.FORBIDDEN, "Insufficient permissions"));
    }

    return next();
  };
}

module.exports = allowRoles;
