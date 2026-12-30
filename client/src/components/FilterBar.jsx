import { PRIORITY_OPTIONS, SORT_OPTIONS, STATUS_OPTIONS } from '../constants/tickets';

export function FilterBar({ filters, onChange }) {
  const update = (key, value) => {
    onChange((prev) => ({ ...prev, [key]: value }));
  };

  const hasActiveFilters =
    filters.search.trim() !== '' || filters.status !== 'all' || filters.priority !== 'all';

  return (
    <section className="filter-bar" aria-label="Filter tickets">
      <div className="filter-search">
        <input
          type="search"
          placeholder="Search by ID (e.g. TKT-1001), title, or description..."
          value={filters.search}
          onChange={(e) => update('search', e.target.value)}
          aria-label="Search tickets"
        />
      </div>

      <div className="filter-controls">
        <select
          value={filters.status}
          onChange={(e) => update('status', e.target.value)}
          aria-label="Filter by status"
        >
          <option value="all">All Statuses</option>
          {STATUS_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>

        <select
          value={filters.priority}
          onChange={(e) => update('priority', e.target.value)}
          aria-label="Filter by priority"
        >
          <option value="all">All Priorities</option>
          {PRIORITY_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>

        <select
          value={filters.sort}
          onChange={(e) => update('sort', e.target.value)}
          aria-label="Sort tickets"
        >
          {SORT_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>

        {hasActiveFilters && (
          <button
            type="button"
            className="btn btn-ghost"
            onClick={() =>
              onChange((prev) => ({ ...prev, search: '', status: 'all', priority: 'all' }))
            }
          >
            Reset
          </button>
        )}
      </div>
    </section>
  );
}
