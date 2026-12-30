import mongoose from 'mongoose';

const counterSchema = new mongoose.Schema(
  {
    _id: { type: String, required: true },
    seq: { type: Number, default: 0 }
  },
  { versionKey: false }
);

export const Counter = mongoose.models.Counter || mongoose.model('Counter', counterSchema);

/**
 * Atomically increments and returns the next ticket ID (starting at TKT-1001).
 */
export async function getNextTicketId() {
  const updated = await Counter.findByIdAndUpdate(
    'ticket_id',
    { $inc: { seq: 1 } },
    { new: true, upsert: true }
  );
  return `TKT-${1000 + updated.seq}`;
}
