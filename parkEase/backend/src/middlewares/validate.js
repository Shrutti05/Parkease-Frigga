import { validationResult } from 'express-validator';
import ApiError from '../utils/ApiError.js';

// Run after express-validator chains. Converts validation failures into the
// same { success: false, message } shape used by the centralized handler,
// while keeping field details available for clients/debugging.
export default function validate(req, res, next) {
  const result = validationResult(req);

  if (result.isEmpty()) {
    return next();
  }

  const messages = result.array().map((error) => error.msg);
  const error = new ApiError(400, messages.join(', '));
  error.errors = result.array().map((item) => ({
    field: item.path,
    message: item.msg,
  }));
  return next(error);
}
