import { useState } from 'react';

export function DeleteConfirmModal({ ticket, onClose, onConfirm }) {
  const [deleting, setDeleting] = useState(false);

  if (!ticket) return null;

  const handleConfirm = async () => {
    setDeleting(true);
    try {
      await onConfirm(ticket.id);
      onClose();
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose} role="presentation">
      <div
        className="modal modal-sm"
        role="dialog"
        aria-modal="true"
        aria-labelledby="delete-modal-title"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <h2 id="delete-modal-title">Delete Ticket {ticket.id}?</h2>
          <button type="button" className="icon-close" onClick={onClose} aria-label="Close modal">
            ×
          </button>
        </div>

        <p className="delete-copy">
          Are you sure you want to permanently delete <strong>{ticket.title}</strong>? This action
          cannot be undone.
        </p>

        <div className="modal-actions">
          <button type="button" className="btn btn-ghost" onClick={onClose} disabled={deleting}>
            Cancel
          </button>
          <button
            type="button"
            className="btn btn-danger"
            onClick={handleConfirm}
            disabled={deleting}
          >
            {deleting ? 'Deleting...' : 'Delete Ticket'}
          </button>
        </div>
      </div>
    </div>
  );
}
