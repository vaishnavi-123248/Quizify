const COURSE_BADGES = {
  java: { label: 'JAVA', bg: 'linear-gradient(135deg, #2B124C 0%, #EA580C 100%)', tag: 'OOP & JVM' },
  python: { label: 'PY', bg: 'linear-gradient(135deg, #2B124C 0%, #7C3AED 100%)', tag: 'Pythonic' },
  c: { label: 'C', bg: 'linear-gradient(135deg, #1E0B36 0%, #0284C7 100%)', tag: 'Systems' },
  cpp: { label: 'C++', bg: 'linear-gradient(135deg, #2B124C 0%, #8B5CF6 100%)', tag: 'STL & OOP' },
  code: { label: '</>', bg: 'linear-gradient(135deg, #2B124C 0%, #FFAD87 100%)', tag: 'Coding' },
};

export default function CourseIcon({ iconKey = 'code', size = 48 }) {
  const cfg = COURSE_BADGES[iconKey] || COURSE_BADGES.code;
  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: Math.round(size * 0.28),
        background: cfg.bg,
        color: '#ffffff',
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontFamily: "'Plus Jakarta Sans', sans-serif",
        fontWeight: 800,
        fontSize: cfg.label.length > 2 ? Math.round(size * 0.29) : Math.round(size * 0.36),
        letterSpacing: '-0.03em',
        boxShadow: '0 6px 14px rgba(43, 18, 76, 0.18)',
        flexShrink: 0,
      }}
      aria-hidden="true"
    >
      {cfg.label}
    </div>
  );
}
