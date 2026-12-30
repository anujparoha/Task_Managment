import { useCallback, useEffect, useState } from 'react';
import { ticketApi } from '../api/ticketApi';

const DEFAULT_STATS = {
  total: 0,
  byStatus: { open: 0, in_progress: 0, resolved: 0, closed: 0 },
  byPriority: { low: 0, medium: 0, high: 0, critical: 0 }
};

export function useTickets({ enabled = true } = {}) {
  const [tickets, setTickets] = useState([]);
  const [stats, setStats] = useState(DEFAULT_STATS);
  const [dbStatus, setDbStatus] = useState('checking');
  const [filters, setFilters] = useState({
    search: '',
    status: 'all',
    priority: 'all',
    sort: '-createdAt'
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const fetchTickets = useCallback(
    async (activeFilters = filters) => {
      if (!enabled) {
        setTickets([]);
        setStats(DEFAULT_STATS);
        setLoading(false);
        return;
      }

      setLoading(true);
      setError('');
      try {
        const [listRes, healthRes] = await Promise.all([
          ticketApi.listTickets(activeFilters),
          ticketApi.getHealth().catch(() => ({ database: 'disconnected' }))
        ]);
        setTickets(listRes.data || []);
        setStats(listRes.stats || DEFAULT_STATS);
        setDbStatus(healthRes.database || 'unknown');
      } catch (err) {
        setError(err.message || 'Failed to load tickets');
        setDbStatus('disconnected');
      } finally {
        setLoading(false);
      }
    },
    [enabled, filters]
  );

  useEffect(() => {
    if (!enabled) {
      setTickets([]);
      setStats(DEFAULT_STATS);
      setError('');
      return undefined;
    }

    const timer = setTimeout(() => {
      fetchTickets(filters);
    }, 150);
    return () => clearTimeout(timer);
  }, [enabled, filters, fetchTickets]);

  const createTicket = async (payload) => {
    const res = await ticketApi.createTicket(payload);
    await fetchTickets(filters);
    return res.data;
  };

  const updateTicket = async (id, payload) => {
    const res = await ticketApi.updateTicket(id, payload);
    await fetchTickets(filters);
    return res.data;
  };

  const patchTicket = async (id, payload) => {
    const res = await ticketApi.patchTicket(id, payload);
    await fetchTickets(filters);
    return res.data;
  };

  const deleteTicket = async (id) => {
    const res = await ticketApi.deleteTicket(id);
    await fetchTickets(filters);
    return res.data;
  };

  return {
    tickets,
    stats,
    dbStatus,
    filters,
    setFilters,
    loading,
    error,
    refresh: () => fetchTickets(filters),
    createTicket,
    updateTicket,
    patchTicket,
    deleteTicket
  };
}
