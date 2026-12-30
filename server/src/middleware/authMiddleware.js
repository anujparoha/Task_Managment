import jwt from 'jsonwebtoken';
import { userRepository } from '../repositories/userRepository.js';
import { getJwtSecret } from '../services/authService.js';
import { AppError } from '../services/ticketService.js';

/**
 * Verifies the Bearer JWT and attaches the authenticated user to req.user.
 */
export async function requireAuth(req, _res, next) {
  try {
    const authHeader = req.headers.authorization || '';
    const [scheme, token] = authHeader.split(' ');

    if (scheme !== 'Bearer' || !token) {
      throw new AppError('Authentication required. Please log in.', 401);
    }

    let decoded;
    try {
      decoded = jwt.verify(token, getJwtSecret());
    } catch {
      throw new AppError('Invalid or expired authentication token', 401);
    }

    const user = await userRepository.findById(decoded.sub);
    if (!user) {
      throw new AppError('User account not found', 401);
    }

    req.user = {
      id: String(user._id),
      name: user.name,
      email: user.email,
      role: user.role
    };

    next();
  } catch (err) {
    next(err);
  }
}

/**
 * Restricts route access to users having one of the allowed roles.
 */
export function requireRole(...allowedRoles) {
  return (req, _res, next) => {
    if (!req.user) {
      return next(new AppError('Authentication required', 401));
    }
    if (!allowedRoles.includes(req.user.role)) {
      return next(new AppError('Forbidden: insufficient permissions for this action', 403));
    }
    return next();
  };
}
