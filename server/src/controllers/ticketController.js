import { ticketService } from '../services/ticketService.js';

export const ticketController = {
  async create(req, res, next) {
    try {
      const ticket = await ticketService.createTicket(req.body, req.user);
      res.status(201).json({
        success: true,
        message: 'Ticket created successfully',
        data: ticket
      });
    } catch (err) {
      next(err);
    }
  },

  async list(req, res, next) {
    try {
      const result = await ticketService.listTickets(req.query, req.user);
      res.status(200).json({
        success: true,
        data: result.tickets,
        stats: result.stats
      });
    } catch (err) {
      next(err);
    }
  },

  async stats(req, res, next) {
    try {
      const stats = await ticketService.getStats(req.user);
      res.status(200).json({
        success: true,
        data: stats
      });
    } catch (err) {
      next(err);
    }
  },

  async getById(req, res, next) {
    try {
      const ticket = await ticketService.getTicket(req.params.id, req.user);
      res.status(200).json({
        success: true,
        data: ticket
      });
    } catch (err) {
      next(err);
    }
  },

  async update(req, res, next) {
    try {
      const partial = req.method === 'PATCH';
      const ticket = await ticketService.updateTicket(req.params.id, req.body, {
        partial,
        actor: req.user
      });
      res.status(200).json({
        success: true,
        message: 'Ticket updated successfully',
        data: ticket
      });
    } catch (err) {
      next(err);
    }
  },

  async remove(req, res, next) {
    try {
      const deleted = await ticketService.deleteTicket(req.params.id, req.user);
      res.status(200).json({
        success: true,
        message: 'Ticket deleted successfully',
        data: deleted
      });
    } catch (err) {
      next(err);
    }
  }
};
