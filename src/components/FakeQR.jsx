// Decorative, deterministic QR-style code. It is NOT scannable and encodes nothing real.
const SIZE = 25;

function hash(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function buildGrid(seed) {
  let s = hash(seed) || 1;
  const rand = () => {
    s ^= s << 13;
    s ^= s >>> 17;
    s ^= s << 5;
    return (s >>> 0) / 4294967296;
  };
  const grid = Array.from({ length: SIZE }, () => Array.from({ length: SIZE }, () => rand() > 0.52));
  const finder = (r0, c0) => {
    for (let r = -1; r <= 7; r++) {
      for (let c = -1; c <= 7; c++) {
        const rr = r0 + r;
        const cc = c0 + c;
        if (rr < 0 || cc < 0 || rr >= SIZE || cc >= SIZE) continue;
        const edge = r === 0 || r === 6 || c === 0 || c === 6;
        const core = r >= 2 && r <= 4 && c >= 2 && c <= 4;
        grid[rr][cc] = r >= 0 && r <= 6 && c >= 0 && c <= 6 && (edge || core);
      }
    }
  };
  finder(0, 0);
  finder(0, SIZE - 7);
  finder(SIZE - 7, 0);
  return grid;
}

export default function FakeQR({ seed = 'demo', size = 200 }) {
  const grid = buildGrid(seed);
  const cells = [];
  grid.forEach((row, r) =>
    row.forEach((on, c) => {
      if (on) cells.push(<rect key={`${r}-${c}`} x={c + 2} y={r + 2} width="1.02" height="1.02" />);
    }),
  );
  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${SIZE + 4} ${SIZE + 4}`}
      role="img"
      aria-label="Demo payment QR code (not a real code)"
      shapeRendering="crispEdges"
    >
      <rect width={SIZE + 4} height={SIZE + 4} fill="#fff" />
      <g fill="#2a1f1a">{cells}</g>
    </svg>
  );
}
