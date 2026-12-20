// A dot-matrix eye, like halftone ASCII art: dot size follows how dark each cell is.
// Pure decoration (aria-hidden). `open` runs from 0 (shut, a single line) to 1 (wide open).

const COLS = 46;
const ROWS = 23;

/** Deterministic noise in [0, 1), so the scattered edge dots never jump between renders. */
function noise(x: number, y: number): number {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return n - Math.floor(n);
}

/** Darkness of one cell, 0..1. u runs -1..1 across the eye, v -1..1 down it. */
function shade(u: number, v: number, open: number): number {
  const lid = 0.62 * open * Math.max(0, 1 - u * u); // half-height of the almond at this column
  const edge = Math.abs(Math.abs(v) - lid);
  const r = Math.hypot(u * 1.7, v * 1.15);
  const inside = Math.abs(v) < lid;
  if (edge < 0.09 && Math.abs(u) < 1) return 1; // eyelid outline
  if (inside) {
    if (Math.hypot(u * 1.7 + 0.18, v * 1.15 + 0.2) < 0.13) return 0; // catch-light
    if (r < 0.26) return 1; // pupil
    if (r < 0.55) return 0.62 + 0.25 * noise(u, v); // iris, textured
    return 0.14; // white of the eye
  }
  // Outside: a few dots that thin out with distance, like the dissolving edges of halftone art.
  const away = Math.max(0, Math.abs(v) - lid) + Math.max(0, Math.abs(u) - 1);
  return noise(u * 3.1, v * 2.3) > 0.55 + away * 1.4 ? 0.25 * (1 - away) : 0;
}

export function DotEye({ className, open = 1 }: { className?: string; open?: number }) {
  const dots: { x: number; y: number; r: number }[] = [];
  for (let row = 0; row < ROWS; row++) {
    for (let col = 0; col < COLS; col++) {
      const u = (col / (COLS - 1)) * 2.4 - 1.2;
      const v = (row / (ROWS - 1)) * 2 - 1;
      const d = shade(u, v, open);
      if (d > 0.04) dots.push({ x: col + 0.5, y: row + 0.5, r: 0.48 * Math.sqrt(d) });
    }
  }
  return (
    <svg className={className} viewBox={`0 0 ${COLS} ${ROWS}`} aria-hidden="true" focusable="false">
      {dots.map((d) => (
        <circle key={`${d.x}-${d.y}`} cx={d.x} cy={d.y} r={d.r} fill="currentColor" />
      ))}
    </svg>
  );
}
