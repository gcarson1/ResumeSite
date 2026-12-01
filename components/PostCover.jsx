// Generated cover for a blog post, in the site's palette. Deterministic per slug,
// so server and browser render the same thing.
const PALETTE = ["#6ee7d6", "#a78bfa", "#7dd3fc", "#818cf8"];

function hash(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) h = Math.imul(h ^ str.charCodeAt(i), 16777619);
  return h >>> 0;
}

export default function PostCover({ slug, tags = [], className }) {
  const h = hash(slug);
  const ai = h % PALETTE.length;
  const a = PALETTE[ai];
  const b = PALETTE[(ai + 1 + ((h >>> 3) % (PALETTE.length - 1))) % PALETTE.length]; // never equals a
  const id = `pc-${h.toString(36)}`;
  const ax = 20 + (h % 40);
  const bx = 55 + ((h >>> 5) % 35);

  return (
    <svg className={className} viewBox="0 0 800 400" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <radialGradient id={`${id}-a`} cx={`${ax}%`} cy="30%" r="55%">
          <stop offset="0" stopColor={a} stopOpacity="0.55" />
          <stop offset="1" stopColor={a} stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`${id}-b`} cx={`${bx}%`} cy="85%" r="55%">
          <stop offset="0" stopColor={b} stopOpacity="0.45" />
          <stop offset="1" stopColor={b} stopOpacity="0" />
        </radialGradient>
        <pattern id={`${id}-dots`} width="22" height="22" patternUnits="userSpaceOnUse">
          <circle cx="2" cy="2" r="1.3" fill="#c7cdf0" opacity="0.22" />
        </pattern>
      </defs>
      <rect width="800" height="400" fill="#0c0e1a" />
      <rect width="800" height="400" fill={`url(#${id}-a)`} />
      <rect width="800" height="400" fill={`url(#${id}-b)`} />
      <rect width="800" height="400" fill={`url(#${id}-dots)`} />
      {tags.map((t, i) => (
        <g key={t} transform={`translate(${36 + i * 150} 340)`}>
          <rect width="136" height="34" rx="17" fill="#ffffff" fillOpacity="0.06" stroke="#ffffff" strokeOpacity="0.16" />
          <text x="68" y="22" textAnchor="middle" fill="#eceef8" fontFamily="ui-monospace, monospace" fontSize="14">
            {t}
          </text>
        </g>
      ))}
    </svg>
  );
}
