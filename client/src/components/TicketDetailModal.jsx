import { formatDate, getPriorityLabel, getStatusLabel } from '../constants/tickets';

export function TicketDetailModal({ ticket, onClose, onEdit, onDelete }) {
  if (!ticket) return null;

  return (
    <div className="modal-backdrop" onClick={onClose} role="presentation">
      <div
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="detail-modal-title"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <div>
            <span className="detail-id-pill">{ticket.id}</span>
            <h2 id="detail-modal-title">{ticket.title}</h2>
          </div>
          <button type="button" className="icon-close" onClick={onClose} aria-label="Close modal">
            ×
          </button>
        </div>

        <div className="detail-meta">
          <span className={`pill badge-status status-${ticket.status}`}>
            Status: {getStatusLabel(ticket.status)}
          </span>
          <span className={`pill badge-priority priority-${ticket.priority}`}>
            Priority: {getPriorityLabel(ticket.priority)}
          </span>
        </div>

        <div className="detail-body">
          <h3>Description</h3>
          <p>{ticket.description}</p>
        </div>

        <dl className="detail-timestamps">
          <div>
            <dt>Created</dt>
            <dd>{formatDate(ticket.createdAt)}</dd>
          </div>
          <div>
            <dt>Last Updated</dt>
            <dd>{formatDate(ticket.updatedAt)}</dd>
          </div>
          <div>
            <dt>Mongo Document ID</dt>
            <dd className="mono">{ticket.mongoId || '—'}</dd>
          </div>
          <div>
            <dt>Owner</dt>
            <dd>
              {ticket.createdBy?.name
                ? `${ticket.createdBy.name} (${ticket.createdBy.email})`
                : '—'}
            </dd>
          </div>
        </dl>

        <div className="modal-actions">
          <button
            type="button"
            className="btn btn-danger"
            onClick={() => {
              onClose();
              onDelete(ticket);
            }}
          >
            Delete
          </button>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => {
              onClose();
              onEdit(ticket);
            }}
          >
            Edit Ticket
          </button>
        </div>
      </div>
    </div>
  );
}
