import { authService } from '../services/authService.js';

export const authController = {
  async signup(req, res, next) {
    try {
      const result = await authService.signup(req.body);
      res.status(201).json({
        success: true,
        message: 'Account created successfully',
        data: result
      });
    } catch (err) {
      next(err);
    }
  },

  async login(req, res, next) {
    try {
      const result = await authService.login(req.body);
      res.status(200).json({
        success: true,
        message: 'Logged in successfully',
        data: result
      });
    } catch (err) {
      next(err);
    }
  },

  async me(req, res, next) {
    try {
      const user = await authService.getCurrentUser(req.user.id);
      res.status(200).json({
        success: true,
        data: user
      });
    } catch (err) {
      next(err);
    }
  },

  async listUsers(_req, res, next) {
    try {
      const users = await authService.listUsers();
      res.status(200).json({
        success: true,
        data: users
      });
    } catch (err) {
      next(err);
    }
  }
};
