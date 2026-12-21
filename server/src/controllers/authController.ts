import { Request, Response, NextFunction } from 'express';
import bcrypt from 'bcryptjs';
import { User } from '../models/User.js';
import { AppError } from '../utils/AppError.js';
import { sendResponse } from '../utils/apiResponse.js';
import { signToken, setAuthCookie, clearAuthCookie } from '../utils/jwt.js';

export const register = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { name, email, password, phone } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return next(new AppError('An account with this email already exists', 409));
    }

    // Salt rounds: 12
    const salt = await bcrypt.genSalt(12);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Enforce role: 'user' - never allow role from client
    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      phone,
      role: 'user'
    });

    const token = signToken({ id: user._id.toString(), role: user.role });
    setAuthCookie(res, token);

    const safeUser = user.toJSON();

    sendResponse(res, 201, 'Registration successful', {
      user: safeUser,
      token
    });
  } catch (error) {
    next(error);
  }
};

export const login = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { email, password } = req.body;

    // Look up user including password field
    const user = await User.findOne({ email }).select('+password');

    // Generic error to prevent user enumeration
    if (!user || !(await user.comparePassword(password))) {
      return next(new AppError('Invalid email or password', 401));
    }

    const token = signToken({ id: user._id.toString(), role: user.role });
    setAuthCookie(res, token);

    const safeUser = user.toJSON();

    sendResponse(res, 200, 'Login successful', {
      user: safeUser,
      token
    });
  } catch (error) {
    next(error);
  }
};

export const logout = (
  _req: Request,
  res: Response,
  _next: NextFunction
): void => {
  clearAuthCookie(res);
  sendResponse(res, 200, 'Logged out successfully');
};

export const getMe = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  if (!req.user) {
    return next(new AppError('Not authenticated', 401));
  }
  sendResponse(res, 200, 'User profile fetched successfully', {
    user: req.user.toJSON()
  });
};

