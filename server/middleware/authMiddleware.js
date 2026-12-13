import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import AppError from '../utils/AppError.js';

export const protect = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return next(new AppError('Not authorized, authentication token is required', 401));
    }

    const token = authHeader.split(' ')[1];
    if (!token) {
      return next(new AppError('Not authorized, authentication token is missing', 401));
    }

    const secret = process.env.JWT_SECRET || 'dev_fallback_secret';
    const decoded = jwt.verify(token, secret);

    const user = await User.findById(decoded.id).select('-password');
    if (!user) {
      return next(new AppError('Not authorized, user account no longer exists', 401));
    }

    req.user = user;
    next();
  } catch (error) {
    next(error);
  }
};
