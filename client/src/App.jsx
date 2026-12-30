import { useState } from 'react';
import { authApi } from './api/ticketApi';
import { AuthPage } from './components/AuthPage';
import { DeleteConfirmModal } from './components/DeleteConfirmModal';
import { FilterBar } from './components/FilterBar';
import { StatsBar } from './components/StatsBar';
import { TicketDetailModal } from './components/TicketDetailModal';
import { TicketModal } from './components/TicketModal';
import { TicketTable } from './components/TicketTable';
import { useAuth } from './hooks/useAuth';
import { useTickets } from './hooks/useTickets';

export default function App() {
  const { user, initializing, isAdmin, login, signup, logout } = useAuth();

  const {
    tickets,
    stats,
    dbStatus,
    filters,
    setFilters,
    loading,
    error,
    refresh,
    createTicket,
    updateTicket,
    patchTicket,
    deleteTicket
  } = useTickets({ enabled: Boolean(user) });

  const [modalOpen, setModalOpen] = useState(false);
  const [editingTicket, setEditingTicket] = useState(null);
  const [viewingTicket, setViewingTicket] = useState(null);
  const [deletingTicket, setDeletingTicket] = useState(null);
  const [usersModalOpen, setUsersModalOpen] = useState(false);
  const [usersList, setUsersList] = useState([]);
  const [usersLoading, setUsersLoading] = useState(false);
  const [toast, setToast] = useState(null);

  const showToast = (message, tone = 'success') => {
    setToast({ message, tone });
    setTimeout(() => {
      setToast((current) => (current?.message === message ? null : current));
    }, 3200);
  };

  if (initializing) {
    return (
      <div className="auth-shell">
        <div className="auth-card">
          <p className="empty-state">Checking your session...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <AuthPage
        onLogin={async (creds) => {
          const loggedIn = await login(creds);
          showToast(`Welcome back, ${loggedIn.name}`);
        }}
        onSignup={async (payload) => {
          const created = await signup(payload);
          showToast(`Account created for ${created.name}`);
        }}
      />
    );
  }

  const openCreateModal = () => {
    setEditingTicket(null);
    setModalOpen(true);
  };

  const openEditModal = (ticket) => {
    setEditingTicket(ticket);
    setModalOpen(true);
  };

  const openUsersModal = async () => {
    setUsersModalOpen(true);
    setUsersLoading(true);
    try {
      const res = await authApi.listUsers();
      setUsersList(res.data || []);
    } catch (err) {
      showToast(err.message || 'Failed to load users', 'error');
      setUsersModalOpen(false);
    } finally {
      setUsersLoading(false);
    }
  };

  const handleSaveTicket = async (payload) => {
    if (editingTicket) {
      const updated = await updateTicket(editingTicket.id, payload);
      showToast(`Updated ticket ${updated.id}`);
    } else {
      const created = await createTicket(payload);
      showToast(`Created ticket ${created.id}`);
    }
  };

  const handleQuickPatch = async (id, field, value) => {
    try {
      await patchTicket(id, { [field]: value });
      showToast(`Updated ${id} ${field}`);
    } catch (err) {
      showToast(err.message || `Failed to update ${id}`, 'error');
    }
  };

  const handleDelete = async (id) => {
    try {
      await deleteTicket(id);
      showToast(`Deleted ticket ${id}`);
    } catch (err) {
      showToast(err.message || `Failed to delete ${id}`, 'error');
      throw err;
    }
  };

  return (
    <div className="app-shell">
      <header className="app-header">
        <div>
          <div className="brand-row">
            <h1>TicketDesk</h1>
            <span className={`db-pill db-${dbStatus}`}>
              <span className="db-dot" />
              MongoDB: {dbStatus}
            </span>
          </div>
          <p className="app-subtitle">
            {isAdmin
              ? 'Admin View — managing all tickets across users'
              : 'My Tickets — creating and managing your own tickets'}
          </p>
        </div>

        <div className="header-actions">
          <div className="user-badge" title={user.email}>
            <span className="user-name">{user.name}</span>
            <span className={`role-pill role-${user.role}`}>{user.role}</span>
          </div>
          {isAdmin && (
            <button type="button" className="btn btn-secondary" onClick={openUsersModal}>
              Users
            </button>
          )}
          <button type="button" className="btn btn-secondary" onClick={refresh} disabled={loading}>
            {loading ? 'Syncing...' : 'Refresh'}
          </button>
          <button type="button" className="btn btn-primary" onClick={openCreateModal}>
            + New Ticket
          </button>
          <button type="button" className="btn btn-ghost" onClick={logout}>
            Log Out
          </button>
        </div>
      </header>

      <main className="app-main">
        {error && (
          <div className="alert alert-error" role="alert">
            <span>{error}</span>
            <button type="button" className="btn btn-sm btn-ghost" onClick={refresh}>
              Retry
            </button>
          </div>
        )}

        <StatsBar stats={stats} />
        <FilterBar filters={filters} onChange={setFilters} />

        <section className="panel">
          <TicketTable
            tickets={tickets}
            loading={loading}
            isAdmin={isAdmin}
            onView={setViewingTicket}
            onEdit={openEditModal}
            onDelete={setDeletingTicket}
            onQuickStatusChange={(id, status) => handleQuickPatch(id, 'status', status)}
            onQuickPriorityChange={(id, priority) => handleQuickPatch(id, 'priority', priority)}
            onCreateFirst={openCreateModal}
          />
        </section>
      </main>

      <TicketModal
        isOpen={modalOpen}
        ticket={editingTicket}
        onClose={() => setModalOpen(false)}
        onSubmit={handleSaveTicket}
      />

      <TicketDetailModal
        ticket={viewingTicket}
        onClose={() => setViewingTicket(null)}
        onEdit={openEditModal}
        onDelete={setDeletingTicket}
      />

      <DeleteConfirmModal
        ticket={deletingTicket}
        onClose={() => setDeletingTicket(null)}
        onConfirm={handleDelete}
      />

      {usersModalOpen && (
        <div
          className="modal-backdrop"
          onClick={() => setUsersModalOpen(false)}
          role="presentation"
        >
          <div
            className="modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="users-modal-title"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-header">
              <div>
                <h2 id="users-modal-title">Registered Users (Admin Only)</h2>
                <p className="modal-subtitle">Accounts authenticated via JWT &amp; bcrypt</p>
              </div>
              <button
                type="button"
                className="icon-close"
                onClick={() => setUsersModalOpen(false)}
                aria-label="Close modal"
              >
                ×
              </button>
            </div>

            {usersLoading ? (
              <p className="empty-state">Loading users...</p>
            ) : (
              <div className="users-list">
                {usersList.map((u) => (
                  <div key={u.id} className="user-row">
                    <div>
                      <strong>{u.name}</strong>
                      <div className="owner-email">{u.email}</div>
                    </div>
                    <span className={`role-pill role-${u.role}`}>{u.role}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {toast && (
        <div className={`toast toast-${toast.tone}`} role="status">
          {toast.message}
        </div>
      )}
    </div>
  );
}
