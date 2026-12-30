import mongoose from 'mongoose';

export const TICKET_STATUSES = ['open', 'in_progress', 'resolved', 'closed'];
export const TICKET_PRIORITIES = ['low', 'medium', 'high', 'critical'];

const ticketSchema = new mongoose.Schema(
  {
    id: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      index: true
    },
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      minlength: [3, 'Title must be at least 3 characters'],
      maxlength: [150, 'Title cannot exceed 150 characters']
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
      minlength: [5, 'Description must be at least 5 characters'],
      maxlength: [5000, 'Description cannot exceed 5000 characters']
    },
    status: {
      type: String,
      enum: {
        values: TICKET_STATUSES,
        message: `Status must be one of: ${TICKET_STATUSES.join(', ')}`
      },
      default: 'open',
      index: true
    },
    priority: {
      type: String,
      enum: {
        values: TICKET_PRIORITIES,
        message: `Priority must be one of: ${TICKET_PRIORITIES.join(', ')}`
      },
      default: 'medium',
      index: true
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Ticket owner is required'],
      index: true
    }
  },
  {
    timestamps: true,
    versionKey: false,
    toJSON: {
      transform(_doc, ret) {
        // Expose mongoId for reference while keeping human-friendly `id` primary.
        ret.mongoId = String(ret._id);
        delete ret._id;
        return ret;
      }
    }
  }
);

ticketSchema.index({ title: 'text', description: 'text', id: 'text' });

export const Ticket = mongoose.models.Ticket || mongoose.model('Ticket', ticketSchema);
