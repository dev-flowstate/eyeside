import type { Verbosity } from './settings';
import { DISTANCE_RANK, type Direction, type Distance, type Placed } from './spatial';

const HISTORY_FRAMES = 3;
/** A class must be seen in this many of the last HISTORY_FRAMES frames, to ignore one-frame flickers. */
const MIN_FRAMES = 2;
/** A class unseen this long counts as new when it comes back. */
const FORGET_MS = 4000;
const COOLDOWN_MS = 4000;
/** Close hazards skip the cooldown, but are not repeated faster than this. */
const HAZARD_REPEAT_MS = 1500;
/**
 * How long a class must stay farther away than last said before "coming closer" counts as news
 * again. Without this, in a crowd the nearest person keeps changing between frames, and every
 * flicker between "near" and "close" re-announced a hazard (seen on real street video).
 */
const SETTLE_MS = 2000;
/** A new direction only counts as moving sideways once seen in this many frames in a row. */
const DIRECTION_FRAMES = 2;

interface Memory {
  lastSeen: number;
  /** What was last said about this class. */
  said?: { at: number; distance: Distance; direction: Direction };
  /** When the class was first seen farther away than `said`, while it stays farther. */
  fartherSince?: number;
  /** The current direction and for how many frames in a row it has held. */
  direction?: { value: Direction; frames: number };
}

/** Decides what is worth saying. Keeps per-class memory between frames; use a fresh one after a pause. */
export class Announcer {
  private history: Set<string>[] = [];
  private memory = new Map<string, Memory>();

  /** Feed one frame. Returns what is due now, most important first: 1 item, or 2 in detailed mode. */
  observe(items: Placed[], now: number, verbosity: Verbosity): Placed[] {
    // One entry per class: its most important instance in this frame.
    const best = new Map<string, Placed>();
    for (const item of items) {
      const current = best.get(item.label);
      if (!current || item.priority > current.priority) best.set(item.label, item);
    }

    this.history.push(new Set(best.keys()));
    if (this.history.length > HISTORY_FRAMES) this.history.shift();

    for (const [label, mem] of this.memory) {
      if (now - mem.lastSeen > FORGET_MS) this.memory.delete(label);
    }

    const due: Placed[] = [];
    for (const [label, item] of best) {
      if (this.history.filter((frame) => frame.has(label)).length < MIN_FRAMES) continue;
      const mem = this.memory.get(label) ?? { lastSeen: now };
      mem.lastSeen = now;
      this.memory.set(label, mem);

      mem.direction =
        mem.direction?.value === item.direction
          ? { value: item.direction, frames: mem.direction.frames + 1 }
          : { value: item.direction, frames: 1 };

      // Staying farther away for a while lowers the band to beat, so coming closer again is news again.
      if (mem.said && DISTANCE_RANK[item.distance] < DISTANCE_RANK[mem.said.distance]) {
        mem.fartherSince ??= now;
        if (now - mem.fartherSince >= SETTLE_MS) {
          mem.said.distance = item.distance;
          mem.fartherSince = undefined;
        }
      } else {
        mem.fartherSince = undefined;
      }

      if (audible(item, verbosity) && isDue(item, mem, now)) due.push(item);
    }

    return due.sort((a, b) => b.priority - a.priority).slice(0, verbosity === 'detailed' ? 2 : 1);
  }

  /** Call with the items actually spoken, so their cooldowns start now. */
  markSaid(items: Placed[], now: number): void {
    for (const item of items) {
      const mem = this.memory.get(item.label);
      if (mem) {
        mem.said = { at: now, distance: item.distance, direction: item.direction };
        mem.fartherSince = undefined;
      }
    }
  }
}

/** brief: near and close only. normal: also far people and vehicles. detailed: everything. */
function audible(item: Placed, verbosity: Verbosity): boolean {
  if (verbosity === 'detailed' || item.distance !== 'far') return true;
  return verbosity === 'normal' && item.important;
}

/** Due if new, closer than last said, or moved sideways (steadily) while near/close; then cooldowns apply. */
function isDue(item: Placed, mem: Memory, now: number): boolean {
  const said = mem.said;
  if (!said) return true;
  const closer = DISTANCE_RANK[item.distance] > DISTANCE_RANK[said.distance];
  const moved =
    item.distance !== 'far' &&
    item.direction !== said.direction &&
    (mem.direction?.frames ?? 0) >= DIRECTION_FRAMES;
  if (!closer && !moved) return false;
  return now - said.at >= (item.hazard ? HAZARD_REPEAT_MS : COOLDOWN_MS);
}
