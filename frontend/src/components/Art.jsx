/** Illustrated stand-ins used until real photos are uploaded in the admin. */
import { mediaUrl } from "../api";

const SKIES = [
  ["#FFE7A3", "#F7F3EA"],
  ["#CFE0FA", "#F4F7FC"],
  ["#FFD27A", "#FCEFD9"],
  ["#BFD3F2", "#EEF2F8"],
  ["#F3E1C7", "#FBF7F0"],
];

function Win({ x, y, w, h, lit }) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} fill={lit ? "#FFD666" : "#9DB8E3"} stroke="#174A9C" strokeWidth="1.4" />
      <line x1={x + w / 2} y1={y} x2={x + w / 2} y2={y + h} stroke="#174A9C" strokeWidth="1" />
    </g>
  );
}

export function BuildingArt({ seed = 0, segment = "Residential" }) {
  const [sky, ground] = SKIES[seed % SKIES.length];
  const rnd = (n) => ((Math.sin(seed * 999 + n * 77) + 1) / 2);
  let building;
  if (segment === "Commercial") {
    building = (
      <g>
        <rect x="120" y="40" width="160" height="190" fill="#E8EEF8" stroke="#174A9C" strokeWidth="2" />
        {Array.from({ length: 8 }, (_, r) => Array.from({ length: 6 }, (_, c) => (
          <rect key={`${r}${c}`} x={128 + c * 25.5} y={48 + r * 22} width="22" height="18"
            fill={rnd(r * 6 + c) > 0.75 ? "#FFD666" : "#A9C2EA"} stroke="#174A9C" strokeWidth=".8" />
        )))}
        <rect x="290" y="110" width="70" height="120" fill="#F4F1E8" stroke="#174A9C" strokeWidth="2" />
        {Array.from({ length: 4 }, (_, r) => <Win key={r} x={302} y={122 + r * 26} w={46} h={18} lit={rnd(r + 40) > 0.6} />)}
      </g>
    );
  } else if (segment === "Hospitality") {
    building = (
      <g>
        {[40, 150, 260].map((x, i) => (
          <g key={x} transform={`translate(${x} ${110 + (i % 2) * 14})`}>
            <polygon points="0,40 50,0 100,40" fill="#174A9C" />
            <rect x="8" y="40" width="84" height="76" fill="#F7F3EA" stroke="#174A9C" strokeWidth="2" />
            <rect x="18" y="56" width="64" height="60" fill="#9DB8E3" stroke="#174A9C" strokeWidth="1.6" />
            <line x1="50" y1="56" x2="50" y2="116" stroke="#174A9C" />
            <line x1="34" y1="56" x2="34" y2="116" stroke="#174A9C" strokeWidth=".6" />
          </g>
        ))}
      </g>
    );
  } else {
    building = (
      <g>
        <rect x="80" y="96" width="240" height="134" fill="#F7F3EA" stroke="#174A9C" strokeWidth="2" />
        <rect x="70" y="88" width="260" height="10" fill="#174A9C" />
        <rect x="180" y="40" width="150" height="50" fill="#EDE6D6" stroke="#174A9C" strokeWidth="2" />
        <rect x="170" y="32" width="170" height="9" fill="#174A9C" />
        <Win x={196} y={50} w={46} h={32} lit={rnd(1) > 0.5} />
        <Win x={262} y={50} w={52} h={32} lit={rnd(2) > 0.5} />
        <rect x="96" y="128" width="86" height="102" fill="#9DB8E3" stroke="#174A9C" strokeWidth="2" />
        <line x1="125" y1="128" x2="125" y2="230" stroke="#174A9C" />
        <line x1="154" y1="128" x2="154" y2="230" stroke="#174A9C" />
        <Win x={206} y={124} w={44} h={44} lit={rnd(3) > 0.4} />
        <Win x={262} y={124} w={44} h={44} lit={rnd(4) > 0.6} />
        <rect x="216" y="180" width="30" height="50" fill="#C08A4D" stroke="#174A9C" strokeWidth="2" />
      </g>
    );
  }
  return (
    <svg viewBox="0 0 400 260" className="art" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id={`sky${seed}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={sky} />
          <stop offset="1" stopColor={ground} />
        </linearGradient>
      </defs>
      <rect width="400" height="260" fill={`url(#sky${seed})`} />
      <circle cx={60 + rnd(9) * 280} cy="46" r="18" fill="#FFBF00" opacity=".85" />
      <g stroke="#174A9C" strokeOpacity=".12">
        {Array.from({ length: 21 }, (_, i) => <line key={`v${i}`} x1={i * 20} y1="0" x2={i * 20} y2="260" />)}
        {Array.from({ length: 14 }, (_, i) => <line key={`h${i}`} x1="0" y1={i * 20} x2="400" y2={i * 20} />)}
      </g>
      {building}
      <rect y="230" width="400" height="30" fill="#174A9C" opacity=".12" />
      <line x1="0" y1="230" x2="400" y2="230" stroke="#174A9C" strokeWidth="2" />
      {[20, 360].map((x, i) => (
        <g key={x}>
          <line x1={x + 12} y1="230" x2={x + 12} y2="196" stroke="#174A9C" strokeWidth="2" />
          <circle cx={x + 12} cy={186 - i * 6} r={18 + i * 4} fill="#7FA35B" opacity=".55" stroke="#174A9C" strokeWidth="1.5" />
        </g>
      ))}
    </svg>
  );
}

/** Photo when available, otherwise the fallback element. */
export function Media({ src, alt = "", fallback, className = "" }) {
  const url = mediaUrl(src);
  return (
    <div className={`media ${className}`}>
      {url ? <img src={url} alt={alt} loading="lazy" /> : fallback}
    </div>
  );
}
