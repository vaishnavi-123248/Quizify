export default function LoadingSpinner({ fullScreen = false, label = 'Loading...' }) {
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '0.85rem',
        padding: fullScreen ? '4rem 1rem' : '2.5rem 1rem',
        minHeight: fullScreen ? '60vh' : undefined,
      }}
    >
      <div
        style={{
          width: '38px',
          height: '38px',
          border: '3.5px solid #e2e8f0',
          borderTopColor: '#4f46e5',
          borderRadius: '50%',
          animation: 'spin 0.75s linear infinite',
        }}
      />
      <span className="text-muted text-sm">{label}</span>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
