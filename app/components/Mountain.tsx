// Illustrated Mount Bintumani at dawn. The dashed trail climbs past four camps
// (Apply, Build, Pitch, Raise) to a Sierra Leone flag on the summit.

const TRAIL = "M250 470 C380 455 470 448 560 428 S720 392 800 362 S900 300 935 262 S990 196 1010 160";
const CAMPS: [number, number, string][] = [
  [420, 449, "1"],
  [640, 410, "2"],
  [872, 318, "3"],
];

function trees(seed: number, n: number, y0: number, spread: number) {
  let s = seed;
  const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  return Array.from({ length: n }, () => {
    const x = r() * 1440;
    const h = 22 + r() * 26;
    const y = y0 + r() * spread;
    return `M${x.toFixed(0)} ${y.toFixed(0)}l${(h * 0.32).toFixed(1)} ${-h.toFixed(0)} ${(h * 0.32).toFixed(1)} ${h.toFixed(0)}Z`;
  }).join("");
}

export function HeroScene() {
  return (
    <svg className="scene" viewBox="0 0 1440 480" preserveAspectRatio="xMidYMax slice" role="img" aria-label="Mount Bintumani at sunrise, with a trail climbing past four camps to a Sierra Leone flag on the summit">
      <defs>
        <radialGradient id="glow" cx="1060" cy="235" r="300" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#fff6c2" stopOpacity=".95" />
          <stop offset="1" stopColor="#fff6c2" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="peak" x1="0" y1="150" x2="0" y2="480" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#3fb267" />
          <stop offset="1" stopColor="#1f8a45" />
        </linearGradient>
      </defs>
      <circle cx="1060" cy="235" r="300" fill="url(#glow)" />
      <circle className="sun" cx="1060" cy="235" r="66" fill="#ffe27a" />
      <path d="M0 330L120 292 230 314 360 252 470 290 590 240 700 280 820 232 930 268 1060 218 1180 262 1300 226 1440 268V480H0Z" fill="#8fbfd6" opacity=".6" />
      <path d="M0 480V360C150 320 260 340 380 356 470 370 560 336 650 352L780 480Z" fill="#2b8f4c" />
      <path d="M520 480 760 300 860 338 1010 150 1080 206 1130 186 1290 330 1440 296V480Z" fill="url(#peak)" />
      <path d="M1010 150 1080 206 1130 186 1290 330 1440 296V480H990L1035 310Z" fill="#17713a" opacity=".75" />
      <path d="M760 300 860 338 1010 150" fill="none" stroke="#a6efbd" strokeWidth="3" opacity=".7" />
      <path d="M0 480V418C200 388 380 430 600 410 820 390 1000 440 1200 414 1320 400 1400 410 1440 404V480Z" fill="#0f6b2a" />
      <path d={trees(7, 26, 432, 30)} fill="#0b5520" />
      <path className="trail" d={TRAIL} fill="none" stroke="#fff" strokeWidth="3.5" strokeLinecap="round" strokeDasharray="2 11" />
      {CAMPS.map(([x, y, n]) => (
        <g key={n}>
          <circle cx={x} cy={y} r="20" fill="#fff" />
          <circle cx={x} cy={y} r="20" fill="none" stroke="#0f6b2a" strokeOpacity=".25" strokeWidth="4" />
          <text x={x} y={y + 7} textAnchor="middle" fontSize="20" fontWeight="800" fill="#0f6b2a" fontFamily="Archivo, sans-serif">{n}</text>
        </g>
      ))}
      <g>
        <path d="M1010 162V96" stroke="#fff" strokeWidth="4" strokeLinecap="round" />
        <path d="M1012 97h46v11h-46z" fill="#1eb53a" />
        <path d="M1012 108h46v11h-46z" fill="#fff" />
        <path d="M1012 119h46v11h-46z" fill="#0072c6" />
        <circle cx="1010" cy="160" r="20" fill="#ffd23f" />
        <text x="1010" y="167" textAnchor="middle" fontSize="20" fontWeight="800" fill="#1a1400" fontFamily="Archivo, sans-serif">4</text>
      </g>
      <g className="climber">
        <circle r="10" fill="#ffd23f" stroke="#fff" strokeWidth="4" />
        <animateMotion dur="12s" repeatCount="indefinite" path={TRAIL} keyPoints="0;1;1" keyTimes="0;.8;1" calcMode="linear" />
      </g>
    </svg>
  );
}

export function Ridge({ className = "ridge" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 1440 120" preserveAspectRatio="none" aria-hidden="true">
      <path d="M0 120V70L140 40 260 62 400 18 520 52 640 30 760 60 900 8 1010 44 1130 26 1260 58 1440 30V120Z" fill="var(--ridge-far)" />
      <path d="M0 120V92C180 72 360 100 560 86S900 66 1100 90 1360 84 1440 80V120Z" fill="var(--ridge-near)" />
    </svg>
  );
}
