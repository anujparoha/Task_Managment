import {
  PRIORITY_OPTIONS,
  STATUS_OPTIONS,
  formatDate,
  getPriorityLabel
} from '../constants/tickets';

export function TicketTable({
  tickets,
  loading,
  isAdmin = false,
  onView,
  onEdit,
  onDelete,
  onQuickStatusChange,
  onQuickPriorityChange,
  onCreateFirst
}) {
  if (loading && tickets.length === 0) {
    return (
      <div className="empty-state">
        <p>Loading tickets from MongoDB...</p>
      </div>
    );
  }

  if (tickets.length === 0) {
    return (
      <div className="empty-state">
        <h3>No tickets found</h3>
        <p>Create a new ticket or adjust your search and filter criteria.</p>
        <button type="button" className="btn btn-primary" onClick={onCreateFirst}>
          + Create Ticket
        </button>
      </div>
    );
  }

  return (
    <div className="table-wrapper">
      <table className="ticket-table">
        <thead>
          <tr>
            <th>ID</th>
            <th>Title &amp; Description</th>
            {isAdmin && <th>Owner</th>}
            <th>Status</th>
            <th>Priority</th>
            <th>Updated</th>
            <th className="actions-col">Actions</th>
          </tr>
        </thead>
        <tbody>
          {tickets.map((ticket) => (
            <tr key={ticket.id}>
              <td className="id-cell">
                <button
                  type="button"
                  className="id-link"
                  onClick={() => onView(ticket)}
                  title="View full ticket details"
                >
                  {ticket.id}
                </button>
              </td>

              <td className="title-cell">
                <button
                  type="button"
                  className="title-link"
                  onClick={() => onView(ticket)}
                >
                  {ticket.title}
                </button>
                <p className="ticket-snippet">{ticket.description}</p>
              </td>

              {isAdmin && (
                <td className="owner-cell">
                  <span className="owner-name">{ticket.createdBy?.name || 'Unknown'}</span>
                  <span className="owner-email">{ticket.createdBy?.email || ''}</span>
                </td>
              )}

              <td>
                <select
                  className={`inline-select badge-status status-${ticket.status}`}
                  value={ticket.status}
                  onChange={(e) => onQuickStatusChange(ticket.id, e.target.value)}
                  aria-label={`Change status for ${ticket.id}`}
                >
                  {STATUS_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </td>

              <td>
                <select
                  className={`inline-select badge-priority priority-${ticket.priority}`}
                  value={ticket.priority}
                  onChange={(e) => onQuickPriorityChange(ticket.id, e.target.value)}
                  aria-label={`Change priority for ${ticket.id}`}
                  title={`Priority: ${getPriorityLabel(ticket.priority)}`}
                >
                  {PRIORITY_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </td>

              <td className="date-cell">{formatDate(ticket.updatedAt)}</td>

              <td className="actions-cell">
                <button
                  type="button"
                  className="btn btn-sm btn-ghost"
                  onClick={() => onView(ticket)}
                >
                  View
                </button>
                <button
                  type="button"
                  className="btn btn-sm btn-secondary"
                  onClick={() => onEdit(ticket)}
                >
                  Edit
                </button>
                <button
                  type="button"
                  className="btn btn-sm btn-danger"
                  onClick={() => onDelete(ticket)}
                >
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
