export default function StatCard({ icon: Icon, label, value, subtitle, accent = '#6D28D9' }) {
  return (
    <div className="card" style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '1rem' }}>
      <div>
        <div className="text-sm text-muted" style={{ fontWeight: 500, marginBottom: '0.35rem' }}>
          {label}
        </div>
        <div
          style={{
            fontFamily: "'Plus Jakarta Sans', sans-serif",
            fontSize: '1.85rem',
            fontWeight: 800,
            color: 'var(--text)',
            lineHeight: 1.15,
          }}
        >
          {value}
        </div>
        {subtitle && (
          <div className="text-xs text-muted" style={{ marginTop: '0.4rem' }}>
            {subtitle}
          </div>
        )}
      </div>
      {Icon && (
        <div
          style={{
            width: '44px',
            height: '44px',
            borderRadius: '12px',
            background: `${accent}14`,
            color: accent,
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}
        >
          <Icon size={22} />
        </div>
      )}
    </div>
  );
}
