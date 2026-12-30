import { Router } from 'express';
import { ticketController } from '../controllers/ticketController.js';
import { requireAuth } from '../middleware/authMiddleware.js';
import { validateCreateTicket, validateUpdateTicket } from '../middleware/validateTicket.js';

const router = Router();

router.use(requireAuth);

router.get('/stats', ticketController.stats);
router.get('/', ticketController.list);
router.post('/', validateCreateTicket, ticketController.create);
router.get('/:id', ticketController.getById);
router.put('/:id', validateUpdateTicket, ticketController.update);
router.patch('/:id', validateUpdateTicket, ticketController.update);
router.delete('/:id', ticketController.remove);

export default router;
