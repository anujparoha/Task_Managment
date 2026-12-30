import { getNextTicketId } from '../models/Counter.js';
import { TICKET_PRIORITIES, TICKET_STATUSES } from '../models/Ticket.js';
import { ticketRepository } from '../repositories/ticketRepository.js';

export class AppError extends Error {
  constructor(message, statusCode = 500, details = null) {
    super(message);
    this.name = 'AppError';
    this.statusCode = statusCode;
    this.details = details;
  }
}

function getTicketOwnerId(ticket) {
  if (!ticket.createdBy) return null;
  if (typeof ticket.createdBy === 'object' && ticket.createdBy._id) {
    return String(ticket.createdBy._id);
  }
  return String(ticket.createdBy);
}

function assertCanAccessTicket(ticket, actor) {
  if (!actor) {
    throw new AppError('Authentication required', 401);
  }
  if (actor.role === 'admin') {
    return;
  }
  const ownerId = getTicketOwnerId(ticket);
  if (ownerId !== actor.id) {
    throw new AppError('Forbidden: you do not have permission to access this ticket', 403);
  }
}

export const ticketService = {
  async createTicket(payload, actor) {
    if (!actor?.id) {
      throw new AppError('Authentication required', 401);
    }

    const id = payload.id?.trim() || (await getNextTicketId());

    const existing = await ticketRepository.findById(id);
    if (existing) {
      throw new AppError(`Ticket with id "${id}" already exists`, 409);
    }

    const ticketData = {
      id,
      title: payload.title,
      description: payload.description,
      status: payload.status || 'open',
      priority: payload.priority || 'medium',
      createdBy: actor.id
    };

    return ticketRepository.create(ticketData);
  },

  async listTickets(query, actor) {
    const { status, priority, search, sort } = query;

    if (status && status !== 'all' && !TICKET_STATUSES.includes(status)) {
      throw new AppError(`Invalid status filter "${status}"`, 400);
    }
    if (priority && priority !== 'all' && !TICKET_PRIORITIES.includes(priority)) {
      throw new AppError(`Invalid priority filter "${priority}"`, 400);
    }

    const ownerId = actor?.role === 'admin' ? undefined : actor?.id;

    const [tickets, stats] = await Promise.all([
      ticketRepository.findAll({ status, priority, search, sort, ownerId }),
      ticketRepository.getStats({ ownerId })
    ]);

    return { tickets, stats };
  },

  async getTicket(identifier, actor) {
    const ticket = await ticketRepository.findById(identifier);
    if (!ticket) {
      throw new AppError(`Ticket "${identifier}" not found`, 404);
    }
    assertCanAccessTicket(ticket, actor);
    return ticket;
  },

  async updateTicket(identifier, payload, { partial = false, actor } = {}) {
    const existing = await ticketRepository.findById(identifier);
    if (!existing) {
      throw new AppError(`Ticket "${identifier}" not found`, 404);
    }
    assertCanAccessTicket(existing, actor);

    const updates = {};
    const fields = ['title', 'description', 'status', 'priority'];

    for (const field of fields) {
      if (payload[field] !== undefined) {
        updates[field] = payload[field];
      }
    }

    if (!partial) {
      if (updates.title === undefined || updates.description === undefined) {
        throw new AppError('Title and description are required for full update', 400);
      }
    }

    if (Object.keys(updates).length === 0) {
      throw new AppError('At least one updatable field (title, description, status, priority) must be provided', 400);
    }

    return ticketRepository.updateById(identifier, updates);
  },

  async deleteTicket(identifier, actor) {
    const existing = await ticketRepository.findById(identifier);
    if (!existing) {
      throw new AppError(`Ticket "${identifier}" not found`, 404);
    }
    assertCanAccessTicket(existing, actor);

    return ticketRepository.deleteById(identifier);
  },

  async getStats(actor) {
    const ownerId = actor?.role === 'admin' ? undefined : actor?.id;
    return ticketRepository.getStats({ ownerId });
  }
};
