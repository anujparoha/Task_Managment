import { AppError } from '../services/ticketService.js';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateSignup(req, _res, next) {
  const { name, email, password } = req.body || {};
  const errors = [];

  if (typeof name !== 'string' || name.trim().length < 2) {
    errors.push('name must be at least 2 characters');
  } else if (name.trim().length > 80) {
    errors.push('name cannot exceed 80 characters');
  }

  if (typeof email !== 'string' || !EMAIL_REGEX.test(email.trim())) {
    errors.push('email must be a valid email address');
  }

  if (typeof password !== 'string' || password.length < 6) {
    errors.push('password must be at least 6 characters');
  } else if (password.length > 128) {
    errors.push('password cannot exceed 128 characters');
  }

  if (errors.length > 0) {
    return next(new AppError('Validation failed', 400, errors));
  }
  return next();
}

export function validateLogin(req, _res, next) {
  const { email, password } = req.body || {};
  const errors = [];

  if (typeof email !== 'string' || !EMAIL_REGEX.test(email.trim())) {
    errors.push('email must be a valid email address');
  }

  if (typeof password !== 'string' || password.length === 0) {
    errors.push('password is required');
  }

  if (errors.length > 0) {
    return next(new AppError('Validation failed', 400, errors));
  }
  return next();
}
