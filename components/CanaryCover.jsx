// Generated cover art for Canary: DAW-style lanes of clips with waveforms
// and a moving playhead. Deterministic so server and client render the same.

const LANES = [
  { color: "#facc15", clips: [[40, 240], [270, 520], [560, 760]] },
  { color: "#6ee7d6", clips: [[40, 360], [400, 600]] },
  { color: "#a5b4fc", clips: [[120, 330], [350, 470], [500, 760]] },
  { color: "#f472b6", clips: [[40, 180], [210, 430], [620, 760]] },
];

function rand(seed) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function wave(x0, x1, mid, amp, seed) {
  const r = rand(seed);
  let d = `M${x0} ${mid}`;
  for (let x = x0; x <= x1; x += 3) {
    const env = Math.sin(((x - x0) / (x1 - x0)) * Math.PI);
    const a = amp * env * (0.35 + r() * 0.65);
    d += `M${x} ${(mid - a).toFixed(1)}L${x} ${(mid + a).toFixed(1)}`;
  }
  return d;
}

export default function CanaryCover({ className }) {
  const laneH = 72;
  const top = 64;
  return (
    <svg
      className={className}
      viewBox="0 0 800 400"
      role="img"
      aria-label="Canary: waveform clips across four tracks with a playhead"
      preserveAspectRatio="xMidYMid slice"
    >
      <defs>
        <linearGradient id="cv-bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#0d1020" />
          <stop offset="1" stopColor="#151a2e" />
        </linearGradient>
        <linearGradient id="cv-head" x1="0" x2="1">
          <stop offset="0" stopColor="#facc15" stopOpacity="0" />
          <stop offset="1" stopColor="#facc15" stopOpacity="0.35" />
        </linearGradient>
      </defs>
      <rect width="800" height="400" fill="url(#cv-bg)" />
      {/* ruler */}
      {Array.from({ length: 33 }, (_, i) => (
        <line
          key={i}
          x1={40 + i * 22.5}
          x2={40 + i * 22.5}
          y1={36}
          y2={i % 4 === 0 ? 50 : 44}
          stroke="#3b4266"
          strokeWidth="1"
        />
      ))}
      {LANES.map((lane, li) => {
        const y = top + li * (laneH + 10);
        return (
          <g key={li}>
            <rect x="0" y={y} width="800" height={laneH} fill="#ffffff" opacity="0.025" />
            {lane.clips.map(([x0, x1], ci) => (
              <g key={ci}>
                <rect
                  x={x0}
                  y={y + 4}
                  width={x1 - x0}
                  height={laneH - 8}
                  rx="6"
                  fill={lane.color}
                  opacity="0.12"
                  stroke={lane.color}
                  strokeOpacity="0.5"
                />
                <path
                  d={wave(x0 + 8, x1 - 8, y + laneH / 2, laneH / 2 - 12, (li + 1) * 97 + ci * 13)}
                  stroke={lane.color}
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  opacity="0.9"
                />
              </g>
            ))}
          </g>
        );
      })}
      <g className="canary-playhead">
        <rect x="-60" y="30" width="60" height="370" fill="url(#cv-head)" />
        <line x1="0" x2="0" y1="30" y2="400" stroke="#facc15" strokeWidth="2" />
        <path d="M-7 30h14l-7 9z" fill="#facc15" />
      </g>
    </svg>
  );
}
