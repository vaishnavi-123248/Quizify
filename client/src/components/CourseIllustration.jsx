export default function CourseIllustration({ iconKey = 'code', compact = false }) {
  const height = compact ? 112 : 144;

  const themes = {
    java: {
      bg: 'linear-gradient(135deg, #2B124C 0%, #7C2D12 58%, #EA580C 100%)',
      tag: 'JVM • OOP',
      snippet: 'public class Main {}',
    },
    python: {
      bg: 'linear-gradient(135deg, #1E0B36 0%, #5B21B6 55%, #8B5CF6 100%)',
      tag: 'Clean • Versatile',
      snippet: 'def solve(x): yield x',
    },
    c: {
      bg: 'linear-gradient(135deg, #1E0B36 0%, #1E3A8A 58%, #0284C7 100%)',
      tag: 'Pointers • Systems',
      snippet: 'int *ptr = malloc(n);',
    },
    cpp: {
      bg: 'linear-gradient(135deg, #2B124C 0%, #6D28D9 55%, #D97706 115%)',
      tag: 'STL • Templates',
      snippet: 'std::unique_ptr<T>',
    },
    code: {
      bg: 'linear-gradient(135deg, #2B124C 0%, #6D28D9 65%, #FFAD87 100%)',
      tag: 'Programming',
      snippet: 'while(learning) {}',
    },
  };

  const t = themes[iconKey] || themes.code;

  return (
    <div
      style={{
        position: 'relative',
        height,
        borderRadius: '16px',
        background: t.bg,
        overflow: 'hidden',
        padding: '1rem',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        color: '#ffffff',
      }}
    >
      {/* Decorative SVG Artwork per Language */}
      <svg
        viewBox="0 0 220 120"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        style={{ position: 'absolute', right: '-8px', bottom: '-6px', width: compact ? '138px' : '168px', opacity: 0.9, pointerEvents: 'none' }}
        aria-hidden="true"
      >
        <circle cx="155" cy="65" r="52" fill="rgba(255,255,255,0.08)" />
        <circle cx="170" cy="48" r="34" fill="rgba(255,173,135,0.18)" />

        {iconKey === 'java' && (
          <g>
            {/* Stylized Steaming Coffee Cup & Braces */}
            <path d="M126 30C124 22 132 18 130 10" stroke="#FFD6BA" strokeWidth="3" strokeLinecap="round" />
            <path d="M142 28C140 20 148 16 146 8" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" />
            <path d="M112 42H164V68C164 81.255 153.255 92 140 92H136C122.745 92 112 81.255 112 68V42Z" fill="rgba(255,255,255,0.22)" stroke="#FFFFFF" strokeWidth="2.5" />
            <path d="M164 48H172C176.418 48 180 51.582 180 56V60C180 64.418 176.418 68 172 68H164" stroke="#FFD6BA" strokeWidth="2.5" strokeLinecap="round" />
            <rect x="104" y="96" width="68" height="6" rx="3" fill="#FFAD87" />
          </g>
        )}

        {iconKey === 'python' && (
          <g>
            {/* Interlocking Pythonic Loops & Nodes */}
            <rect x="115" y="24" width="44" height="36" rx="14" fill="rgba(255,255,255,0.2)" stroke="#FFFFFF" strokeWidth="2.5" />
            <rect x="142" y="48" width="44" height="36" rx="14" fill="rgba(255,173,135,0.28)" stroke="#FFD6BA" strokeWidth="2.5" />
            <circle cx="129" cy="36" r="3.5" fill="#FFAD87" />
            <circle cx="172" cy="72" r="3.5" fill="#FFFFFF" />
            <path d="M110 92L122 82L134 92" stroke="#FFD6BA" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        )}

        {iconKey === 'c' && (
          <g>
            {/* Memory Blocks & Pointer Arrow */}
            <rect x="108" y="34" width="34" height="28" rx="6" fill="rgba(255,255,255,0.18)" stroke="#FFFFFF" strokeWidth="2.2" />
            <rect x="156" y="54" width="38" height="30" rx="6" fill="rgba(255,173,135,0.26)" stroke="#FFD6BA" strokeWidth="2.2" />
            <path d="M142 48C152 48 150 68 156 68" stroke="#FFAD87" strokeWidth="2.8" strokeLinecap="round" />
            <circle cx="125" cy="48" r="4" fill="#FFAD87" />
            <text x="163" y="73" fill="#FFFFFF" fontSize="11" fontWeight="700" fontFamily="monospace">0x7F</text>
          </g>
        )}

        {iconKey === 'cpp' && (
          <g>
            {/* Isometric STL Cube & Double Plus */}
            <polygon points="150,22 182,38 182,72 150,88 118,72 118,38" fill="rgba(255,255,255,0.16)" stroke="#FFFFFF" strokeWidth="2.2" />
            <path d="M150 22V55M150 55L182 38M150 55L118 38" stroke="#FFD6BA" strokeWidth="2" />
            <path d="M138 72H148M143 67V77M156 72H166M161 67V77" stroke="#FFFFFF" strokeWidth="2.4" strokeLinecap="round" />
          </g>
        )}

        {iconKey === 'code' && (
          <g>
            <rect x="112" y="28" width="76" height="58" rx="10" fill="rgba(255,255,255,0.16)" stroke="#FFFFFF" strokeWidth="2.2" />
            <path d="M132 50L123 58L132 66M168 50L177 58L168 66M154 46L146 70" stroke="#FFD6BA" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        )}
      </svg>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', position: 'relative', zIndex: 1 }}>
        <span
          style={{
            fontSize: '0.72rem',
            fontWeight: 700,
            padding: '0.24rem 0.65rem',
            borderRadius: '9999px',
            background: 'rgba(255, 255, 255, 0.18)',
            backdropFilter: 'blur(6px)',
            letterSpacing: '0.02em',
          }}
        >
          {t.tag}
        </span>
      </div>

      <div style={{ position: 'relative', zIndex: 1 }}>
        <code
          style={{
            fontSize: '0.76rem',
            background: 'rgba(15, 5, 30, 0.36)',
            padding: '0.28rem 0.6rem',
            borderRadius: '8px',
            color: '#FFD6BA',
            fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
          }}
        >
          {t.snippet}
        </code>
      </div>
    </div>
  );
}
