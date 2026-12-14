export default function ScoreChart({ items = [], title = 'Score Performance' }) {
  if (!items || items.length === 0) {
    return (
      <div className="card">
        <h3 style={{ fontSize: '1.1rem', marginBottom: '0.5rem' }}>{title}</h3>
        <p className="text-sm text-muted">Complete quizzes to visualize your score trends here.</p>
      </div>
    );
  }

  const displayItems = items.slice(0, 7);

  return (
    <div className="card">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.1rem' }}>
        <h3 style={{ fontSize: '1.1rem' }}>{title}</h3>
        <span className="badge badge-purple">Percentage (%)</span>
      </div>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: `repeat(${displayItems.length}, minmax(0, 1fr))`,
          gap: '0.75rem',
          alignItems: 'end',
          height: '175px',
          paddingTop: '1.25rem',
          borderBottom: '1px solid var(--border)',
        }}
      >
        {displayItems.map((item, idx) => {
          const val = Math.max(0, Math.min(100, Number(item.value) || 0));
          return (
            <div
              key={`${item.label}-${idx}`}
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                height: '100%',
                justifyContent: 'flex-end',
                gap: '0.35rem',
              }}
            >
              <span className="text-xs" style={{ fontWeight: 700, color: '#E6D9FF' }}>
                {val}%
              </span>
              <div
                style={{
                  width: '100%',
                  maxWidth: '42px',
                  height: `${Math.max(8, val)}%`,
                  borderRadius: '10px 10px 4px 4px',
                  background:
                    idx % 2 === 0
                      ? 'linear-gradient(180deg, #C6A8FF 0%, rgba(198, 168, 255, 0.35) 100%)'
                      : 'linear-gradient(180deg, #FFBFA3 0%, rgba(198, 168, 255, 0.45) 100%)',
                  transition: 'height 0.4s ease',
                }}
                title={`${item.label}: ${val}%`}
              />
            </div>
          );
        })}
      </div>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: `repeat(${displayItems.length}, minmax(0, 1fr))`,
          gap: '0.75rem',
          marginTop: '0.55rem',
        }}
      >
        {displayItems.map((item, idx) => (
          <div
            key={`lbl-${item.label}-${idx}`}
            className="text-xs text-muted"
            style={{
              textAlign: 'center',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
            }}
            title={item.label}
          >
            {item.label}
          </div>
        ))}
      </div>
    </div>
  );
}
