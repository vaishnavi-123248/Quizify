export default function Logo({ size = 34 }) {
  return (
    <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.6rem' }}>
      <svg
        width={size}
        height={size}
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="quizifyGlassGrad" x1="0" y1="0" x2="40" y2="40" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#C6A8FF" />
            <stop offset="100%" stopColor="#FFBFA3" />
          </linearGradient>
        </defs>
        <rect width="40" height="40" rx="12" fill="url(#quizifyGlassGrad)" />
        <path
          d="M13.5 20.5L18 24.8L26.5 15.5"
          stroke="#21172E"
          strokeWidth="3.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="29" cy="11" r="3" fill="#30213F" />
      </svg>
      <span
        style={{
          fontFamily: "'Plus Jakarta Sans', sans-serif",
          fontWeight: 800,
          fontSize: '1.3rem',
          letterSpacing: '-0.03em',
          color: '#F8F4FF',
        }}
      >
        Quiz<span className="gradient-text">ify</span>
      </span>
    </div>
  );
}
