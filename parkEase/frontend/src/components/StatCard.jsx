// One dashboard metric tile: icon, value, label, accent colour.
export default function StatCard({ icon, value, label, accent = 'var(--accent-blue)', loading = false }) {
  return (
    <div className="stat-card glass glass-hover">
      <span className="stat-icon" style={{ color: accent }} aria-hidden="true">
        {icon}
      </span>
      <div>
        <p className="stat-value" style={{ color: accent }}>
          {loading ? '—' : value}
        </p>
        <p className="stat-label">{label}</p>
      </div>
    </div>
  );
}
