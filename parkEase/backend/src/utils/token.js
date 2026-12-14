import jwt from 'jsonwebtoken';
import ApiError from './ApiError.js';

// Create a signed JWT for an authenticated user.
// The secret and expiry always come from backend/.env; nothing is hard-coded.
export function generateToken(user) {
  if (!process.env.JWT_SECRET) {
    throw new ApiError(500, 'JWT secret is not configured');
  }

  return jwt.sign(
    { id: user._id.toString(), role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRY || '1d' }
  );
}

// Verify a Bearer token and return its decoded payload.
// Throws an ApiError with a safe client-facing message on failure.
export function verifyToken(token) {
  if (!process.env.JWT_SECRET) {
    throw new ApiError(500, 'JWT secret is not configured');
  }

  try {
    return jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    throw new ApiError(401, 'Invalid or expired token');
  }
}
