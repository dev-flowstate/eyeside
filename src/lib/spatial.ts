import type { Detection } from './detector';

/** Clock position from the walker: 12 is straight ahead, 11 a little left, 1 a little right. */
export type Direction = 9 | 10 | 11 | 12 | 1 | 2 | 3;
export type Distance = 'far' | 'near' | 'close';

export const DISTANCE_RANK: Record<Distance, number> = { far: 0, near: 1, close: 2 };

const params = new URLSearchParams(window.location.search);

function tunable(key: string, fallback: number): number {
  const raw = params.get(key);
  const value = raw ? Number(raw) : NaN;
  return Number.isFinite(value) ? value : fallback;
}

/**
 * Thresholds, as shares of the camera frame. Any of them can be overridden live from the
 * address bar while testing, without a redeploy, e.g. ?near=0.25&close=0.55&score=0.5
 */
export const TUNING = {
  /** Ignore detections less sure than this. */
  minScore: tunable('score', 0.55),
  /**
   * How wide the camera sees, in degrees, across the picture as it is held (upright). Most phone back
   * cameras held upright see about 50 to 65 degrees, which is roughly 11 to 1 o'clock: each clock
   * hour is 30 degrees, so 10 or 2 o'clock only shows on a wide-angle camera.
   */
  fovDegrees: tunable('fov', 60),
  /** The same, from top to bottom of the upright picture. Used to guess distance in steps. */
  vfovDegrees: tunable('vfov', 75),
  /** One walking step, in metres. */
  stepMetres: tunable('step', 0.7),
  /** Box taller than this share of the height: "near". */
  nearHeight: tunable('near', 0.3),
  /** Box taller than this share of the height: "close". */
  closeHeight: tunable('close', 0.6),
  /** Average frame brightness (0 to 255) below which the app says it is too dark. */
  darkBelow: tunable('dark', 40),
};

/** People and vehicles: announced first, and a hazard when close. */
const IMPORTANT = new Set(['person', 'bicycle', 'car', 'motorcycle', 'bus', 'truck']);

/**
 * Classes almost never really in front of someone walking. On street video the model called a
 * food stall a "train" at 58%, so these need more certainty before they are spoken.
 */
const UNLIKELY = new Set([
  'airplane',
  'train',
  'boat',
  'elephant',
  'bear',
  'zebra',
  'giraffe',
  'skis',
  'snowboard',
  'surfboard',
]);
const UNLIKELY_MIN_SCORE = 0.75;

/** Rough real heights in metres, to turn box height into distance. Anything else counts as 0.8 m. */
const REAL_HEIGHT: Record<string, number> = {
  person: 1.65,
  bicycle: 1.0,
  car: 1.5,
  motorcycle: 1.1,
  bus: 3.0,
  truck: 3.0,
  'traffic light': 1.0,
  'fire hydrant': 0.7,
  'stop sign': 0.75,
  bench: 0.85,
  dog: 0.55,
  cat: 0.3,
  cow: 1.4,
  horse: 1.6,
  sheep: 0.9,
  chair: 0.9,
  couch: 0.85,
  'potted plant': 0.6,
  bed: 0.6,
  'dining table': 0.75,
  toilet: 0.75,
  tv: 0.6,
  refrigerator: 1.7,
  sink: 0.25,
  oven: 0.8,
  bottle: 0.25,
  cup: 0.1,
  laptop: 0.25,
  suitcase: 0.65,
  backpack: 0.45,
  umbrella: 0.9,
};
const DEFAULT_HEIGHT = 0.8;
export const MAX_STEPS = 15;

/** Clock hour for a horizontal position in the frame (0 = left edge, 1 = right edge). */
export function clockFor(centreShare: number): Direction {
  const degrees = (centreShare - 0.5) * TUNING.fovDegrees;
  const offset = Math.max(-3, Math.min(3, Math.round(degrees / 30)));
  return (offset <= 0 ? 12 + offset : offset) as Direction;
}

/** Steps to an object from its box height, using its usual real height. 1 to MAX_STEPS. */
function stepsFor(label: string, heightShare: number, touchesEdges: boolean): number {
  if (touchesEdges) return 1; // filling the picture top to bottom: right there
  const real = REAL_HEIGHT[label] ?? DEFAULT_HEIGHT;
  const viewHeight = 2 * Math.tan(((TUNING.vfovDegrees / 2) * Math.PI) / 180);
  const metres = real / (viewHeight * Math.max(heightShare, 0.01));
  return Math.max(1, Math.min(MAX_STEPS, Math.round(metres / TUNING.stepMetres)));
}

export interface Placed extends Detection {
  /** Clock hour, from where the box centre is across the frame. */
  direction: Direction;
  /** Box centre across the frame, 0 (left edge) to 1 (right edge). For the on-screen dial. */
  across: number;
  /** Rough walking steps away. */
  steps: number;
  distance: Distance;
  /** Person or vehicle. */
  important: boolean;
  /** Person or vehicle, close: interrupts speech and gets the strongest vibration. */
  hazard: boolean;
  priority: number;
}

export function placeAll(detections: Detection[], frameWidth: number, frameHeight: number): Placed[] {
  return detections
    .filter((d) => d.score >= (UNLIKELY.has(d.label) ? Math.max(TUNING.minScore, UNLIKELY_MIN_SCORE) : TUNING.minScore))
    .map((d) => place(d, frameWidth, frameHeight));
}

function place(detection: Detection, frameWidth: number, frameHeight: number): Placed {
  const [x, y, width, height] = detection.bbox;
  const centre = (x + width / 2) / frameWidth;
  const heightShare = height / frameHeight;
  const touchesEdges = y <= frameHeight * 0.02 && y + height >= frameHeight * 0.98;

  const direction = clockFor(centre);
  const steps = stepsFor(detection.label, heightShare, touchesEdges);
  const distance: Distance =
    heightShare > TUNING.closeHeight ? 'close' : heightShare > TUNING.nearHeight ? 'near' : 'far';
  const important = IMPORTANT.has(detection.label);
  const priority =
    (important ? 3 : 1) *
    (distance === 'close' ? 3 : distance === 'near' ? 2 : 1) *
    (direction === 12 ? 1.5 : 1);

  return { ...detection, direction, across: centre, steps, distance, important, hazard: important && distance === 'close', priority };
}
