// Small, predictable error type for expected HTTP failures.
// Controllers can do: throw new ApiError(400, 'Email already registered');
// The centralized handler in app.js turns it into { success: false, message }.
export class ApiError extends Error {
  constructor(statusCode, message) {
    super(message);
    this.name = 'ApiError';
    this.statusCode = statusCode;
  }
}

export default ApiError;
