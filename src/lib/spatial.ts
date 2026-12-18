import type { Detection } from './detector';

export type Direction = 'left' | 'ahead' | 'right';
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
  /** Box centre left of this share of the width: "left". */
  leftEdge: tunable('left', 0.33),
  /** Box centre right of this share of the width: "right". */
  rightEdge: tunable('right', 0.67),
  /** Box taller than this share of the height: "near". */
  nearHeight: tunable('near', 0.3),
  /** Box taller than this share of the height: "close". */
  closeHeight: tunable('close', 0.6),
  /** Average frame brightness (0 to 255) below which the app says it is too dark. */
  darkBelow: tunable('dark', 40),
};

/** People and vehicles: announced first, and a hazard when close. */
const IMPORTANT = new Set(['person', 'bicycle', 'car', 'motorcycle', 'bus', 'truck']);

export interface Placed extends Detection {
  direction: Direction;
  distance: Distance;
  /** Person or vehicle. */
  important: boolean;
  /** Person or vehicle, close: interrupts speech and gets the strongest vibration. */
  hazard: boolean;
  priority: number;
}

export function placeAll(detections: Detection[], frameWidth: number, frameHeight: number): Placed[] {
  return detections
    .filter((d) => d.score >= TUNING.minScore)
    .map((d) => place(d, frameWidth, frameHeight));
}

function place(detection: Detection, frameWidth: number, frameHeight: number): Placed {
  const [x, , width, height] = detection.bbox;
  const centre = (x + width / 2) / frameWidth;
  const heightShare = height / frameHeight;

  const direction: Direction = centre < TUNING.leftEdge ? 'left' : centre > TUNING.rightEdge ? 'right' : 'ahead';
  const distance: Distance =
    heightShare > TUNING.closeHeight ? 'close' : heightShare > TUNING.nearHeight ? 'near' : 'far';
  const important = IMPORTANT.has(detection.label);
  const priority =
    (important ? 3 : 1) *
    (distance === 'close' ? 3 : distance === 'near' ? 2 : 1) *
    (direction === 'ahead' ? 1.5 : 1);

  return { ...detection, direction, distance, important, hazard: important && distance === 'close', priority };
}
