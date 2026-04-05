const { ERROR_CODES } = require("../config/constants");
const { errorResponse } = require("../utils/response");

function errorHandler(err, _req, res, _next) {
  if (err.statusCode && err.code) {
    return errorResponse(res, err.statusCode, err.code, err.message, err.details);
  }

  return errorResponse(
    res,
    500,
    ERROR_CODES.INTERNAL_ERROR,
    process.env.NODE_ENV === "production" ? "Internal server error" : err.message,
  );
}

module.exports = errorHandler;
