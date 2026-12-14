import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import ApiError from '../utils/ApiError.js';
import asyncHandler from '../utils/asyncHandler.js';
import { generateToken } from '../utils/token.js';

const BCRYPT_ROUNDS = 10;

// Shape returned to clients. The password hash is deliberately never included.
function publicUser(user) {
  return {
    _id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
  };
}

// POST /api/auth/register
// Public registration always creates a driver. Any role sent by the client is
// ignored on purpose, so nobody can self-register as an administrator.
export const registerUser = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;

  const existingUser = await User.findOne({ email });
  if (existingUser) {
    throw new ApiError(409, 'A user with this email already exists');
  }

  const hashedPassword = await bcrypt.hash(password, BCRYPT_ROUNDS);

  const user = await User.create({
    name,
    email,
    password: hashedPassword,
    role: 'driver',
  });

  res.status(201).json({
    success: true,
    token: generateToken(user),
    user: publicUser(user),
  });
});

// POST /api/auth/login
// Unknown email and wrong password intentionally return the same generic
// message so the endpoint does not reveal which accounts exist.
export const loginUser = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email });
  const passwordMatches = user
    ? await bcrypt.compare(password, user.password)
    : false;

  if (!user || !passwordMatches) {
    throw new ApiError(401, 'Invalid email or password');
  }

  res.status(200).json({
    success: true,
    token: generateToken(user),
    user: publicUser(user),
  });
});
