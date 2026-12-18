import type { Distance } from './spatial';

type Pulse = 'tap' | 'hazard' | Distance;

const PATTERNS: Record<Pulse, number[]> = {
  tap: [30],
  far: [],
  near: [80],
  close: [200, 100, 200],
  hazard: [400, 100, 400, 100, 400],
};

/** Vibrates where the phone can (not iOS). "far" is deliberately silent. */
export function vibrate(pulse: Pulse): void {
  const pattern = PATTERNS[pulse];
  if (pattern.length && typeof navigator.vibrate === 'function') navigator.vibrate(pattern);
}
