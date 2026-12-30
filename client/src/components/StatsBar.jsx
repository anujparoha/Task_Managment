export function StatsBar({ stats }) {
  const cards = [
    { label: 'Total Tickets', value: stats.total, tone: 'neutral' },
    { label: 'Open', value: stats.byStatus?.open ?? 0, tone: 'open' },
    { label: 'In Progress', value: stats.byStatus?.in_progress ?? 0, tone: 'progress' },
    { label: 'Resolved', value: stats.byStatus?.resolved ?? 0, tone: 'resolved' },
    { label: 'Critical Priority', value: stats.byPriority?.critical ?? 0, tone: 'critical' }
  ];

  return (
    <section className="stats-grid" aria-label="Ticket summary">
      {cards.map((card) => (
        <div key={card.label} className={`stat-card tone-${card.tone}`}>
          <span className="stat-label">{card.label}</span>
          <strong className="stat-value">{card.value}</strong>
        </div>
      ))}
    </section>
  );
}
