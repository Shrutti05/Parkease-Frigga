import ApiError from '../utils/ApiError.js';

// Centralized error handler (must be registered last in app.js).
// Expected ApiError instances keep their status/message. Mongo duplicate-key
// errors become a clear client error. Unexpected 5xx details are logged on
// the server but not leaked to clients.
export default function errorHandler(error, req, res, next) {
  let statusCode = error.statusCode || error.status || 500;
  let message = error.message || 'Request failed';

  if (error instanceof ApiError) {
    statusCode = error.statusCode;
    message = error.message;
  } else if (error && error.code === 11000) {
    statusCode = 409;
    const field = error.keyPattern ? Object.keys(error.keyPattern)[0] : 'field';
    message = `A record with this ${field} already exists`;
  } else if (error && error.name === 'ValidationError') {
    statusCode = 400;
    message = Object.values(error.errors || {})
      .map((item) => item.message)
      .join(', ');
  } else if (error && error.name === 'CastError') {
    statusCode = 400;
    message = `Invalid ${error.path || 'identifier'}`;
  }

  if (statusCode >= 500) {
    console.error(error);
    message = 'Internal server error';
  }

  res.status(statusCode).json({
    success: false,
    message,
  });
}
