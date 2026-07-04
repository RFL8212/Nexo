function errorHandler(error, req, res, next) {
  if (res.headersSent) return next(error);

  if (error.name === 'ValidationError') {
    return res.status(422).json({
      message: 'Validation failed',
      errors: Object.values(error.errors).map((item) => item.message)
    });
  }

  if (error.code === 11000) {
    return res.status(409).json({
      message: 'Duplicate key',
      key: error.keyValue
    });
  }

  return res.status(error.status || 500).json({
    message: error.message || 'Internal server error'
  });
}

module.exports = errorHandler;
