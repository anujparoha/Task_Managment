import { useEffect, useState } from 'react';
import { PRIORITY_OPTIONS, STATUS_OPTIONS } from '../constants/tickets';

const INITIAL_FORM = {
  title: '',
  description: '',
  status: 'open',
  priority: 'medium'
};

export function TicketModal({ isOpen, ticket, onClose, onSubmit }) {
  const isEditing = Boolean(ticket);
  const [form, setForm] = useState(INITIAL_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  useEffect(() => {
    if (ticket) {
      setForm({
        title: ticket.title || '',
        description: ticket.description || '',
        status: ticket.status || 'open',
        priority: ticket.priority || 'medium'
      });
    } else {
      setForm(INITIAL_FORM);
    }
    setFormError('');
  }, [ticket, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');

    if (form.title.trim().length < 3) {
      setFormError('Title must be at least 3 characters.');
      return;
    }
    if (form.description.trim().length < 5) {
      setFormError('Description must be at least 5 characters.');
      return;
    }

    setSubmitting(true);
    try {
      await onSubmit({
        title: form.title.trim(),
        description: form.description.trim(),
        status: form.status,
        priority: form.priority
      });
      onClose();
    } catch (err) {
      setFormError(err.message || 'Could not save ticket');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose} role="presentation">
      <div
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="ticket-modal-title"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <div>
            <h2 id="ticket-modal-title">
              {isEditing ? `Edit Ticket ${ticket.id}` : 'Create New Ticket'}
            </h2>
            <p className="modal-subtitle">
              {isEditing
                ? 'Update ticket details stored in MongoDB.'
                : 'A unique ticket ID (e.g. TKT-1001) will be assigned automatically.'}
            </p>
          </div>
          <button type="button" className="icon-close" onClick={onClose} aria-label="Close modal">
            ×
          </button>
        </div>

        <form onSubmit={handleSubmit} className="ticket-form">
          {formError && <div className="alert alert-error">{formError}</div>}

          {isEditing && (
            <div className="form-group">
              <label htmlFor="ticket-id">Ticket ID</label>
              <input id="ticket-id" type="text" value={ticket.id} disabled />
            </div>
          )}

          <div className="form-group">
            <label htmlFor="ticket-title">Title *</label>
            <input
              id="ticket-title"
              type="text"
              placeholder="e.g. Fix API timeout on checkout"
              value={form.title}
              onChange={(e) => setForm((prev) => ({ ...prev, title: e.target.value }))}
              maxLength={150}
              required
              autoFocus
            />
          </div>

          <div className="form-group">
            <label htmlFor="ticket-description">Description *</label>
            <textarea
              id="ticket-description"
              rows={4}
              placeholder="Describe the issue, reproduction steps, or task scope..."
              value={form.description}
              onChange={(e) => setForm((prev) => ({ ...prev, description: e.target.value }))}
              maxLength={5000}
              required
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="ticket-status">Status</label>
              <select
                id="ticket-status"
                value={form.status}
                onChange={(e) => setForm((prev) => ({ ...prev, status: e.target.value }))}
              >
                {STATUS_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="ticket-priority">Priority</label>
              <select
                id="ticket-priority"
                value={form.priority}
                onChange={(e) => setForm((prev) => ({ ...prev, priority: e.target.value }))}
              >
                {PRIORITY_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="modal-actions">
            <button type="button" className="btn btn-ghost" onClick={onClose} disabled={submitting}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? 'Saving...' : isEditing ? 'Save Changes' : 'Create Ticket'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
