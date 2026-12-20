import { CLOCK_SHORT, OBJECTS, type Lang } from '../lib/i18n';
import { MAX_STEPS, TUNING, type Direction, type Placed } from '../lib/spatial';

interface Props {
  items: Placed[];
  lang: Lang;
  paused: boolean;
}

const CX = 200;
const CY = 208;
const R = 172;
/** Steps shown at the outer edge of the dial. Farther things sit on the edge. */
const DIAL_STEPS = 12;
const HOURS: { deg: number; hour: Direction }[] = [
  { deg: -90, hour: 9 },
  { deg: -60, hour: 10 },
  { deg: -30, hour: 11 },
  { deg: 0, hour: 12 },
  { deg: 30, hour: 1 },
  { deg: 60, hour: 2 },
  { deg: 90, hour: 3 },
];
const MAX_SHOWN = 6;

/** Point at `deg` degrees from straight ahead (negative = left), `r` from the walker. */
function at(deg: number, r: number): [number, number] {
  const rad = (deg * Math.PI) / 180;
  return [CX + r * Math.sin(rad), CY - r * Math.cos(rad)];
}

function arc(r: number, from: number, to: number): string {
  const [x1, y1] = at(from, r);
  const [x2, y2] = at(to, r);
  return `M${x1} ${y1}A${r} ${r} 0 0 1 ${x2} ${y2}`;
}

interface Laid {
  item: Placed;
  x: number;
  y: number;
  labelLeft: boolean;
  /** Moves the label down when it would sit on top of another one. */
  labelDy: number;
  text: string;
}

/** Places each dot, then puts its label on whichever side is free, so labels never overlap. */
function layout(shown: Placed[], lang: Lang): Laid[] {
  const rowHeight = lang === 'ur' ? 30 : 24;
  const placed: { x: number; y: number; left: boolean }[] = [];
  return shown.map((item) => {
    const deg = Math.max(-88, Math.min(88, (item.across - 0.5) * TUNING.fovDegrees));
    const r = Math.max(26, (Math.min(item.steps, DIAL_STEPS) / DIAL_STEPS) * R);
    const [x, y] = at(deg, r);
    const name = OBJECTS[item.label] ? (lang === 'ur' ? OBJECTS[item.label].ur : OBJECTS[item.label].en) : item.label;
    const count = item.steps >= MAX_STEPS ? `${MAX_STEPS}+` : String(item.steps);
    const text = lang === 'ur' ? `${name} · ${count} قدم` : `${name} · ${count} ${item.steps === 1 ? 'step' : 'steps'}`;

    const clashes = (left: boolean, dy: number) =>
      placed.some((p) => p.left === left && Math.abs(p.y - (y + dy)) < rowHeight && Math.abs(p.x - x) < 170);
    let labelLeft = x > CX + 60;
    let labelDy = 0;
    if (clashes(labelLeft, 0)) {
      if (!clashes(!labelLeft, 0)) labelLeft = !labelLeft;
      else while (clashes(labelLeft, labelDy) && labelDy < rowHeight * 4) labelDy += rowHeight;
    }
    placed.push({ x, y: y + labelDy, left: labelLeft });
    return { item, x, y, labelLeft, labelDy, text };
  });
}

/**
 * The top half of a clock face seen from above, with the walker at the centre: each detected object
 * is a dot at its clock direction, nearer the centre the fewer steps away. Purely visual (for people
 * with some sight, helpers and judges); everything on it is also spoken.
 */
export function Dial({ items, lang, paused }: Props) {
  const half = TUNING.fovDegrees / 2;
  const [cl1, cl2] = [at(-half, R), at(half, R)];
  const shown = [...items].sort((a, b) => b.priority - a.priority).slice(0, MAX_SHOWN);

  return (
    <svg className={paused ? 'dial dial-paused' : 'dial'} viewBox="0 0 400 236" aria-hidden="true" focusable="false">
      <path d={`${arc(R, -90, 90)}Z`} className="dial-face" />
      {/* What the camera can see right now. */}
      <path d={`M${CX} ${CY}L${cl1[0]} ${cl1[1]}A${R} ${R} 0 0 1 ${cl2[0]} ${cl2[1]}Z`} className="dial-view" />
      {[4, 8].map((s) => (
        <path key={s} d={arc((s / DIAL_STEPS) * R, -90, 90)} className="dial-ring" />
      ))}
      {HOURS.map(({ deg, hour }) => {
        const [x1, y1] = at(deg, R - 10);
        const [x2, y2] = at(deg, R);
        const [tx, ty] = at(deg, R + 16);
        return (
          <g key={hour}>
            <line x1={x1} y1={y1} x2={x2} y2={y2} className="dial-tick" />
            <text x={tx} y={ty} className={hour === 12 ? 'dial-hour dial-hour-12' : 'dial-hour'}>
              {CLOCK_SHORT[hour]}
            </text>
          </g>
        );
      })}
      <line x1={CX} y1={CY} x2={CX} y2={CY - R + 12} className="dial-ahead" />
      <circle cx={CX} cy={CY} r="9" className="dial-you" />

      {!paused &&
        layout(shown, lang).map(({ item, x, y, labelLeft, labelDy, text }, i) => {
          // Colour by steps, the same number the label shows: 1-2 close, 3-5 near, more is far.
          const tone = item.hazard ? 'hazard' : item.steps <= 2 ? 'close' : item.steps <= 5 ? 'near' : 'far';
          return (
            <g key={`${item.label}-${i}`} className={`dial-item dial-${tone}`} style={{ transform: `translate(${x}px, ${y}px)` }}>
              {item.hazard && <circle r="16" className="dial-pulse" />}
              <circle r={item.hazard ? 11 : 9} className="dial-dot" />
              <text
                x={labelLeft ? -16 : 16}
                y={5 + labelDy}
                className="dial-label"
                textAnchor={labelLeft ? 'end' : 'start'}
                lang={lang}
              >
                {text}
              </text>
            </g>
          );
        })}
    </svg>
  );
}
