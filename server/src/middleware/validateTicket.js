import { TICKET_PRIORITIES, TICKET_STATUSES } from '../models/Ticket.js';
import { AppError } from '../services/ticketService.js';

function validateFields(body, { requireAll = false } = {}) {
  const errors = [];

  if (requireAll || body.title !== undefined) {
    if (typeof body.title !== 'string' || body.title.trim().length < 3) {
      errors.push('title must be a string with at least 3 characters');
    } else if (body.title.trim().length > 150) {
      errors.push('title cannot exceed 150 characters');
    }
  }

  if (requireAll || body.description !== undefined) {
    if (typeof body.description !== 'string' || body.description.trim().length < 5) {
      errors.push('description must be a string with at least 5 characters');
    } else if (body.description.trim().length > 5000) {
      errors.push('description cannot exceed 5000 characters');
    }
  }

  if (body.status !== undefined && !TICKET_STATUSES.includes(body.status)) {
    errors.push(`status must be one of: ${TICKET_STATUSES.join(', ')}`);
  }

  if (body.priority !== undefined && !TICKET_PRIORITIES.includes(body.priority)) {
    errors.push(`priority must be one of: ${TICKET_PRIORITIES.join(', ')}`);
  }

  if (errors.length > 0) {
    throw new AppError('Validation failed', 400, errors);
  }
}

export function validateCreateTicket(req, _res, next) {
  try {
    validateFields(req.body || {}, { requireAll: true });
    next();
  } catch (err) {
    next(err);
  }
}

export function validateUpdateTicket(req, _res, next) {
  try {
    const isPut = req.method === 'PUT';
    validateFields(req.body || {}, { requireAll: isPut });
    next();
  } catch (err) {
    next(err);
  }
}
