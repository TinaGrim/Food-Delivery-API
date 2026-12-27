// TODO: write one error handler for the whole API.
// See Part 3 (Response format).

export const notFound = (req, res) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
};

export const errorHandler = (err, req, res, next) => {

  let status = err.status || err.statusCode || 500;
  let message = err.message || 'Internal server error';

  if (err.name === 'ValidationError') {
    status = 400;
    message = Object.values(err.errors)
      .map((e) => e.message)
      .join(', ');
  }
  else if (err.name === 'CastError') {
    status = 400;
    message = `Invalid ${err.path}: ${err.value}`;
  }
  else if (err.code === 11000) {
    status = 409;
    const fields = Object.keys(err.keyValue || {}).join(', ');
    message = fields
      ? `Duplicate value for: ${fields}`
      : 'Duplicate key error';
  }

  if (status >= 500) {
    console.error(`ERROR ${req.method} ${req.originalUrl}:`, err.stack || err);
  } else {
    console.warn(`WARN ${req.method} ${req.originalUrl}: ${message}`);
  }

  res.status(status).json({ success: false, message });
};