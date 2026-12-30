import mongoose from 'mongoose';
import { Ticket } from '../models/Ticket.js';

/**
 * Builds a Mongo query matching either the human-friendly ticket `id` (e.g. TKT-1001)
 * or the MongoDB `_id` ObjectId.
 */
function buildIdentifierFilter(identifier) {
  if (mongoose.Types.ObjectId.isValid(identifier)) {
    return { $or: [{ id: identifier }, { _id: identifier }] };
  }
  return { id: identifier };
}

export const ticketRepository = {
  async create(data) {
    const ticket = new Ticket(data);
    await ticket.save();
    return ticket.populate('createdBy', 'name email role');
  },

  async findAll({ status, priority, search, sort = '-createdAt', ownerId } = {}) {
    const filter = {};

    if (ownerId) {
      filter.createdBy = ownerId;
    }
    if (status && status !== 'all') {
      filter.status = status;
    }
    if (priority && priority !== 'all') {
      filter.priority = priority;
    }
    if (search && search.trim()) {
      const regex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      filter.$or = [{ id: regex }, { title: regex }, { description: regex }];
    }

    const allowedSorts = new Set([
      '-createdAt',
      'createdAt',
      '-updatedAt',
      'updatedAt',
      'title',
      '-title',
      'priority',
      '-priority',
      'status',
      '-status'
    ]);
    const safeSort = allowedSorts.has(sort) ? sort : '-createdAt';

    return Ticket.find(filter).populate('createdBy', 'name email role').sort(safeSort).exec();
  },

  async findById(identifier) {
    return Ticket.findOne(buildIdentifierFilter(identifier))
      .populate('createdBy', 'name email role')
      .exec();
  },

  async updateById(identifier, updates) {
    return Ticket.findOneAndUpdate(
      buildIdentifierFilter(identifier),
      { $set: updates },
      { new: true, runValidators: true }
    )
      .populate('createdBy', 'name email role')
      .exec();
  },

  async deleteById(identifier) {
    return Ticket.findOneAndDelete(buildIdentifierFilter(identifier))
      .populate('createdBy', 'name email role')
      .exec();
  },

  async getStats({ ownerId } = {}) {
    const matchStage = ownerId ? { createdBy: new mongoose.Types.ObjectId(ownerId) } : null;
    const basePipeline = matchStage ? [{ $match: matchStage }] : [];

    const [statusCounts, priorityCounts, total] = await Promise.all([
      Ticket.aggregate([...basePipeline, { $group: { _id: '$status', count: { $sum: 1 } } }]),
      Ticket.aggregate([...basePipeline, { $group: { _id: '$priority', count: { $sum: 1 } } }]),
      Ticket.countDocuments(matchStage || {})
    ]);

    const byStatus = { open: 0, in_progress: 0, resolved: 0, closed: 0 };
    for (const entry of statusCounts) {
      if (entry._id in byStatus) byStatus[entry._id] = entry.count;
    }

    const byPriority = { low: 0, medium: 0, high: 0, critical: 0 };
    for (const entry of priorityCounts) {
      if (entry._id in byPriority) byPriority[entry._id] = entry.count;
    }

    return { total, byStatus, byPriority };
  }
};
