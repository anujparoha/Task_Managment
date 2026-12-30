import { Router } from 'express';
import { authController } from '../controllers/authController.js';
import { requireAuth, requireRole } from '../middleware/authMiddleware.js';
import { validateLogin, validateSignup } from '../middleware/validateAuth.js';

const router = Router();

router.post('/signup', validateSignup, authController.signup);
router.post('/login', validateLogin, authController.login);
router.get('/me', requireAuth, authController.me);
router.get('/users', requireAuth, requireRole('admin'), authController.listUsers);

export default router;
