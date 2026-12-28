/**
 * Architectural elevation drawings for each product type. Used wherever no photo is uploaded.
 * Opening symbols follow drafting convention: dashed lines meet at the hinge side.
 */
const W = 200;

function Glass({ x, y, w, h, tone = "glass" }) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} className={`d-${tone}`} />
      {tone === "glass" && (
        <g className="d-shine">
          <line x1={x + w * 0.18} y1={y + h * 0.28} x2={x + w * 0.42} y2={y + h * 0.08} />
          <line x1={x + w * 0.18} y1={y + h * 0.44} x2={x + w * 0.62} y2={y + h * 0.1} />
        </g>
      )}
    </g>
  );
}

function Sash({ x, y, w, h, tone, children, className = "" }) {
  return (
    <g className={className}>
      <rect x={x} y={y} width={w} height={h} className="d-sash" />
      <Glass x={x + 5} y={y + 5} w={w - 10} h={h - 10} tone={tone} />
      {children}
    </g>
  );
}

// dashed "opening" triangle: apex on the hinge side
function Swing({ x, y, w, h, hinge = "left" }) {
  const pts = {
    left: [[x + w, y], [x, y + h / 2], [x + w, y + h]],
    right: [[x, y], [x + w, y + h / 2], [x, y + h]],
    bottom: [[x, y], [x + w / 2, y + h], [x + w, y]],
    top: [[x, y + h], [x + w / 2, y], [x + w, y + h]],
  }[hinge];
  return <polyline className="d-open" points={pts.map((p) => p.join(",")).join(" ")} />;
}

function Arrow({ x1, y1, x2, y2 }) {
  const a = Math.atan2(y2 - y1, x2 - x1);
  const h = 6;
  const p1 = [x2 - h * Math.cos(a - 0.5), y2 - h * Math.sin(a - 0.5)];
  const p2 = [x2 - h * Math.cos(a + 0.5), y2 - h * Math.sin(a + 0.5)];
  return (
    <g className="d-arrow">
      <line x1={x1} y1={y1} x2={x2} y2={y2} />
      <polyline points={`${p1.join(",")} ${x2},${y2} ${p2.join(",")}`} />
    </g>
  );
}

function Handle({ x, y, v = true }) {
  return v ? <rect x={x - 1.5} y={y - 8} width="3" height="16" rx="1.5" className="d-handle" />
    : <rect x={x - 8} y={y - 1.5} width="16" height="3" rx="1.5" className="d-handle" />;
}

function Frame({ x, y, w, h, children }) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} className="d-frame" />
      <rect x={x + 4} y={y + 4} width={w - 8} height={h - 8} className="d-frame-in" />
      {children}
    </g>
  );
}

function Dim({ x1, x2, y, label, below }) {
  return (
    <g className="d-dim">
      <line x1={x1} y1={y} x2={x2} y2={y} />
      <line x1={x1} y1={y - 4} x2={x1} y2={y + 4} />
      <line x1={x2} y1={y - 4} x2={x2} y2={y + 4} />
      {label && <text x={(x1 + x2) / 2} y={below ? y + 9 : y - 4} textAnchor="middle">{label}</text>}
    </g>
  );
}

const WIN = { x: 30, y: 30, w: 140, h: 130 };
const DOOR = { x: 40, y: 14, w: 120, h: 172 };

const drawings = {
  slider: () => {
    const { x, y, w, h } = WIN;
    return (
      <Frame {...WIN}>
        <Sash x={x + 8} y={y + 8} w={w / 2 - 4} h={h - 16} />
        <Sash x={x + w / 2 - 4} y={y + 8} w={w / 2 - 4} h={h - 16} className="d-slide-left">
          <Handle x={x + w / 2 + 2} y={y + h / 2} />
        </Sash>
        <Arrow x1={x + w - 30} y1={y + h + 14} x2={x + w - 70} y2={y + h + 14} />
      </Frame>
    );
  },
  "slider-door": () => {
    const { x, y, w, h } = DOOR;
    return (
      <Frame {...DOOR}>
        <Sash x={x + 8} y={y + 8} w={w / 2 - 4} h={h - 16} />
        <Sash x={x + w / 2 - 4} y={y + 8} w={w / 2 - 4} h={h - 16} className="d-slide-left">
          <Handle x={x + w / 2 + 3} y={y + h * 0.55} />
        </Sash>
        <Arrow x1={x + w - 24} y1={y + h + 10} x2={x + w - 64} y2={y + h + 10} />
      </Frame>
    );
  },
  casement: () => {
    const { x, y, w, h } = WIN;
    const sx = x + 8, sy = y + 8, sw = w - 16, sh = h - 16;
    return (
      <Frame {...WIN}>
        <Sash x={sx} y={sy} w={sw} h={sh} className="d-swing">
          <Swing x={sx + 5} y={sy + 5} w={sw - 10} h={sh - 10} hinge="left" />
          <Handle x={sx + sw - 10} y={sy + sh / 2} />
        </Sash>
      </Frame>
    );
  },
  "tilt-turn": () => {
    const { x, y, w, h } = WIN;
    const sx = x + 8, sy = y + 8, sw = w - 16, sh = h - 16;
    return (
      <Frame {...WIN}>
        <Sash x={sx} y={sy} w={sw} h={sh} className="d-tilt">
          <Swing x={sx + 5} y={sy + 5} w={sw - 10} h={sh - 10} hinge="left" />
          <Swing x={sx + 5} y={sy + 5} w={sw - 10} h={sh - 10} hinge="bottom" />
          <Handle x={sx + sw - 10} y={sy + sh / 2} />
        </Sash>
      </Frame>
    );
  },
  fixed: () => {
    const { x, y, w, h } = WIN;
    return (
      <Frame {...WIN}>
        <Glass x={x + 8} y={y + 8} w={w - 16} h={h - 16} />
        <text x={x + w / 2} y={y + h / 2 + 4} className="d-label" textAnchor="middle">FIXED</text>
      </Frame>
    );
  },
  villa: () => {
    const { x, y, w, h } = WIN;
    const top = 30, sw = (w - 16) / 2;
    return (
      <Frame {...WIN}>
        <Glass x={x + 8} y={y + 8} w={w - 16} h={top - 6} />
        <line x1={x + 4} y1={y + top + 4} x2={x + w - 4} y2={y + top + 4} className="d-frame-in" />
        <Sash x={x + 8} y={y + top + 8} w={sw} h={h - top - 16} className="d-swing">
          <Swing x={x + 13} y={y + top + 13} w={sw - 10} h={h - top - 26} hinge="left" />
        </Sash>
        <Sash x={x + 8 + sw} y={y + top + 8} w={sw} h={h - top - 16} className="d-swing-r">
          <Swing x={x + 13 + sw} y={y + top + 13} w={sw - 10} h={h - top - 26} hinge="right" />
          <Handle x={x + 14 + sw} y={y + top + (h - top) / 2} />
        </Sash>
      </Frame>
    );
  },
  combination: () => {
    const { x, y, w, h } = WIN;
    const side = 36, top = 34;
    return (
      <Frame {...WIN}>
        <Sash x={x + 8} y={y + 8} w={w - 16} h={top - 4}>
          <Swing x={x + 13} y={y + 13} w={w - 26} h={top - 14} hinge="top" />
        </Sash>
        <Sash x={x + 8} y={y + top + 8} w={side} h={h - top - 16}>
          <Swing x={x + 13} y={y + top + 13} w={side - 10} h={h - top - 26} hinge="left" />
        </Sash>
        <Glass x={x + side + 12} y={y + top + 12} w={w - 2 * side - 24} h={h - top - 24} />
        <Sash x={x + w - side - 8} y={y + top + 8} w={side} h={h - top - 16}>
          <Swing x={x + w - side - 3} y={y + top + 13} w={side - 10} h={h - top - 26} hinge="right" />
        </Sash>
      </Frame>
    );
  },
  "glass-corner": () => (
    <g>
      <polygon points="40,40 100,58 100,168 40,150" className="d-frame" />
      <polygon points="100,58 168,40 168,150 100,168" className="d-frame" />
      <polygon points="47,50 96,65 96,158 47,143" className="d-glass" />
      <polygon points="104,65 161,50 161,143 104,158" className="d-glass" />
      <line x1="100" y1="58" x2="100" y2="168" className="d-corner" />
      <g className="d-shine"><line x1="55" y1="80" x2="75" y2="66" /><line x1="115" y1="85" x2="140" y2="64" /></g>
    </g>
  ),
  "vertical-slider": () => {
    const { x, y, w, h } = WIN;
    return (
      <Frame {...WIN}>
        <Sash x={x + 8} y={y + 8} w={w - 16} h={h / 2 - 4} />
        <Sash x={x + 8} y={y + h / 2 - 4} w={w - 16} h={h / 2 - 4} className="d-slide-up">
          <Handle x={x + w / 2} y={y + h / 2 + 4} v={false} />
        </Sash>
        <Arrow x1={x + w + 14} y1={y + h - 20} x2={x + w + 14} y2={y + h - 64} />
      </Frame>
    );
  },
  louver: () => {
    const { x, y, w, h } = WIN;
    const n = 8, gap = (h - 20) / n;
    return (
      <Frame {...WIN}>
        <rect x={x + 8} y={y + 8} width={w - 16} height={h - 16} className="d-glass" />
        <g className="d-louvers">
          {Array.from({ length: n }, (_, i) => (
            <polygon key={i} className="d-blade"
              points={`${x + 12},${y + 12 + i * gap} ${x + w - 12},${y + 12 + i * gap} ${x + w - 12},${y + 12 + i * gap + gap * 0.7} ${x + 12},${y + 12 + i * gap + gap * 0.7}`} />
          ))}
        </g>
      </Frame>
    );
  },
  "slide-fold": () => {
    const { x, y, w, h } = DOOR;
    const n = 4, pw = (w - 16) / n;
    return (
      <Frame {...DOOR}>
        {Array.from({ length: n }, (_, i) => (
          <Sash key={i} x={x + 8 + i * pw} y={y + 8} w={pw} h={h - 16}>
            <Swing x={x + 13 + i * pw} y={y + 13} w={pw - 10} h={h - 26} hinge={i % 2 ? "right" : "left"} />
          </Sash>
        ))}
        <polyline className="d-fold" points={`${x},${y + h + 8} ${x + pw / 2 + 8},${y + h - 2} ${x + pw + 8},${y + h + 8} ${x + pw * 1.5 + 8},${y + h - 2} ${x + pw * 2 + 8},${y + h + 8}`} />
      </Frame>
    );
  },
  "lift-slide": () => {
    const { x, y, w, h } = DOOR;
    return (
      <Frame {...DOOR}>
        <Sash x={x + 8} y={y + 8} w={w / 2 - 4} h={h - 16} />
        <Sash x={x + w / 2 - 4} y={y + 8} w={w / 2 - 4} h={h - 16} className="d-slide-left">
          <Handle x={x + w / 2 + 3} y={y + h * 0.55} />
        </Sash>
        <Arrow x1={x + w - 18} y1={y + h - 26} x2={x + w - 18} y2={y + h - 44} />
        <Arrow x1={x + w - 24} y1={y + h - 50} x2={x + w - 58} y2={y + h - 50} />
      </Frame>
    );
  },
  "corner-slider": () => (
    <g>
      <polygon points="36,26 100,44 100,186 36,168" className="d-frame" />
      <polygon points="100,44 170,26 170,168 100,186" className="d-frame" />
      <polygon points="44,36 72,44 72,172 44,164" className="d-glass" />
      <polygon points="70,48 96,55 96,176 70,169" className="d-glass d-sash-o" />
      <polygon points="104,55 132,48 132,169 104,176" className="d-glass d-sash-o" />
      <polygon points="130,44 162,36 162,164 130,172" className="d-glass" />
      <Arrow x1="86" y1="120" x2="60" y2="112" />
      <Arrow x1="114" y1="120" x2="142" y2="112" />
    </g>
  ),
  swing: () => {
    const { x, y, w, h } = DOOR;
    return (
      <Frame {...DOOR}>
        <Sash x={x + 8} y={y + 8} w={w - 16} h={h - 12} className="d-swing">
          <Swing x={x + 13} y={y + 13} w={w - 26} h={h - 22} hinge="left" />
          <Handle x={x + w - 20} y={y + h * 0.55} />
        </Sash>
      </Frame>
    );
  },
  panel: () => {
    const { x, y, w, h } = DOOR;
    return (
      <Frame {...DOOR}>
        <rect x={x + 8} y={y + 8} width={w - 16} height={h - 12} className="d-wood" />
        <rect x={x + 20} y={y + 22} width={w - 40} height={h * 0.36} className="d-panel" />
        <rect x={x + 20} y={y + 30 + h * 0.36} width={w - 40} height={h * 0.4} className="d-panel" />
        {[0.3, 0.5, 0.7].map((f) => (
          <line key={f} x1={x + 20} y1={y + 22 + h * 0.36 * f} x2={x + w - 20} y2={y + 22 + h * 0.36 * f} className="d-groove" />
        ))}
        <rect x={x + w - 22} y={y + h * 0.5} width="12" height="3" rx="1.5" className="d-handle" />
      </Frame>
    );
  },
  partition: () => (
    <g>
      <line x1="14" y1="28" x2="186" y2="28" className="d-track" />
      <line x1="14" y1="182" x2="186" y2="182" className="d-track" />
      {[0, 1, 2].map((i) => (
        <g key={i} className={i === 1 ? "d-slide-left" : ""}>
          <rect x={20 + i * 54} y={32} width={56} height={146} className="d-glass d-pane" />
          <rect x={20 + i * 54 + 48} y={95} width={3} height={22} rx={1.5} className="d-handle" />
        </g>
      ))}
      <g className="d-shine"><line x1="34" y1="70" x2="52" y2="50" /><line x1="90" y1="75" x2="112" y2="52" /></g>
    </g>
  ),
  shower: () => (
    <g>
      <rect x="24" y="168" width="152" height="12" className="d-tray" />
      <rect x="30" y="24" width="70" height="144" className="d-glass d-pane" />
      <rect x="100" y="24" width="70" height="144" className="d-glass d-pane d-swing-r" />
      <Swing x={104} y={28} w={62} h={136} hinge="right" />
      <path d="M150 40 q14 0 14 12" className="d-pipe" />
      <circle cx="164" cy="56" r="5" className="d-pipe" />
      <rect x="104" y="90" width="3" height="28" rx="1.5" className="d-handle" />
    </g>
  ),
  facade: () => (
    <g>
      <rect x="40" y="14" width="120" height="176" className="d-frame" />
      {Array.from({ length: 6 }, (_, r) =>
        Array.from({ length: 4 }, (_, c) => (
          <rect key={`${r}-${c}`} x={44 + c * 29} y={18 + r * 28.6} width={26} height={25.6}
            className={(r + c) % 3 === 0 ? "d-glass d-glass-dark" : "d-glass"} />
        ))
      )}
    </g>
  ),
  handle: () => (
    <g>
      <rect x="70" y="40" width="30" height="120" rx="15" className="d-rose" />
      <circle cx="85" cy="74" r="10" className="d-rose-in" />
      <path d="M85 74 h70 a8 8 0 0 1 0 16 h-62" className="d-lever" />
      <rect x="80" y="120" width="10" height="18" rx="5" className="d-rose-in" />
    </g>
  ),
  mesh: () => {
    const { x, y, w, h } = WIN;
    return (
      <Frame {...WIN}>
        <rect x={x + 8} y={y + 8} width={w - 16} height={h - 16} className="d-glass" />
        <g className="d-mesh">
          {Array.from({ length: 16 }, (_, i) => (
            <polyline key={i}
              points={`${x + 12 + i * 4},${y + 10} ${x + 14 + i * 4},${y + h / 2} ${x + 12 + i * 4},${y + h - 10}`} />
          ))}
        </g>
        <Arrow x1={x + 90} y1={y + h / 2} x2={x + 120} y2={y + h / 2} />
      </Frame>
    );
  },
};

export default function Drawing({ type = "casement", dims = false, className = "" }) {
  const isDoor = ["slider-door", "slide-fold", "lift-slide", "swing", "panel", "corner-slider"].includes(type);
  const draw = drawings[type] || drawings.casement;
  const box = isDoor ? DOOR : WIN;
  return (
    <svg viewBox={`0 0 ${W} ${W}`} className={`drawing ${className}`} aria-hidden="true">
      {draw()}
      {dims && !["glass-corner", "corner-slider", "handle", "partition", "shower"].includes(type) && (
        <Dim x1={box.x} x2={box.x + box.w} y={box.y + box.h + (isDoor ? 6 : 28)} label="WIDTH" below={isDoor} />
      )}
    </svg>
  );
}
