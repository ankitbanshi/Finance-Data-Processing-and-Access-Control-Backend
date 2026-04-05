function successResponse(res, data, meta, status = 200) {
  const payload = {
    success: true,
    data,
  };

  if (meta) {
    payload.meta = meta;
  }

  return res.status(status).json(payload);
}

function errorResponse(res, status, code, message, details) {
  const payload = {
    success: false,
    error: {
      code,
      message,
    },
  };

  if (details) {
    payload.error.details = details;
  }

  return res.status(status).json(payload);
}

module.exports = {
  successResponse,
  errorResponse,
};
