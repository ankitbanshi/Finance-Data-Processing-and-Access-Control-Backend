const { ZodError } = require("zod");
const { ERROR_CODES } = require("../config/constants");
const AppError = require("../utils/appError");

function validate(schema) {
  return (req, _res, next) => {
    try {
      schema.parse({
        body: req.body,
        query: req.query,
        params: req.params,
      });
      next();
    } catch (error) {
      if (error instanceof ZodError) {
        return next(
          new AppError(
            400,
            ERROR_CODES.VALIDATION_ERROR,
            "Validation failed",
            error.issues,
          ),
        );
      }
      next(error);
    }
  };
}

module.exports = validate;
