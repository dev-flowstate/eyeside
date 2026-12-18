/**
 * Long press and two-finger tap anywhere on an element, for use without TalkBack.
 *
 * They do not fight TalkBack: TalkBack keeps single-finger touches and multi-finger gestures for
 * itself, so these rarely fire while it is on, and nothing here blocks scrolling or swipes.
 * Double tap is handled by the guide screen itself, from button clicks.
 */
export interface GestureHandlers {
  onLongPress: () => void;
  onTwoFingerTap: () => void;
}

const LONG_PRESS_MS = 600;
const TWO_FINGER_MAX_MS = 400;
const MOVE_TOLERANCE_PX = 24;
/** The click that follows a release arrives within this time; after it, clicks count again. */
const SWALLOW_CLICK_MS = 400;

export function attachGestures(element: HTMLElement, handlers: GestureHandlers): () => void {
  const downAt = new Map<number, { x: number; y: number }>();
  let longPressTimer = 0;
  let twoFingerStart: number | null = null;
  let moved = false;
  // After a gesture, the click the browser sends on release must not also press a button.
  // Some gestures (two-finger tap) send no click at all, so the flag also expires.
  let swallowClick = false;
  let swallowTimer = 0;

  const onDown = (event: PointerEvent) => {
    if (downAt.size === 0) {
      swallowClick = false;
      moved = false;
    }
    downAt.set(event.pointerId, { x: event.clientX, y: event.clientY });
    clearTimeout(longPressTimer);
    if (downAt.size === 1) {
      longPressTimer = window.setTimeout(() => {
        swallowClick = true;
        handlers.onLongPress();
      }, LONG_PRESS_MS);
    } else if (downAt.size === 2) {
      twoFingerStart = event.timeStamp;
      swallowClick = true;
    }
  };

  const onMove = (event: PointerEvent) => {
    const start = downAt.get(event.pointerId);
    if (start && Math.hypot(event.clientX - start.x, event.clientY - start.y) > MOVE_TOLERANCE_PX) {
      moved = true;
      clearTimeout(longPressTimer);
    }
  };

  const onUp = (event: PointerEvent) => {
    downAt.delete(event.pointerId);
    clearTimeout(longPressTimer);
    if (downAt.size > 0) return;
    if (twoFingerStart !== null) {
      if (!moved && event.timeStamp - twoFingerStart < TWO_FINGER_MAX_MS) handlers.onTwoFingerTap();
      twoFingerStart = null;
    }
    if (swallowClick) {
      clearTimeout(swallowTimer);
      swallowTimer = window.setTimeout(() => {
        swallowClick = false;
      }, SWALLOW_CLICK_MS);
    }
  };

  const onCancel = (event: PointerEvent) => {
    downAt.delete(event.pointerId);
    clearTimeout(longPressTimer);
    if (downAt.size === 0) twoFingerStart = null;
  };

  // Capture phase, so the swallowed click never reaches the button's own handler.
  const onClick = (event: MouseEvent) => {
    if (!swallowClick) return;
    swallowClick = false;
    event.stopPropagation();
    event.preventDefault();
  };

  // A long press would otherwise open the browser's context menu.
  const onContextMenu = (event: Event) => event.preventDefault();

  element.addEventListener('pointerdown', onDown);
  element.addEventListener('pointermove', onMove);
  element.addEventListener('pointerup', onUp);
  element.addEventListener('pointercancel', onCancel);
  element.addEventListener('click', onClick, { capture: true });
  element.addEventListener('contextmenu', onContextMenu);
  return () => {
    clearTimeout(longPressTimer);
    clearTimeout(swallowTimer);
    element.removeEventListener('pointerdown', onDown);
    element.removeEventListener('pointermove', onMove);
    element.removeEventListener('pointerup', onUp);
    element.removeEventListener('pointercancel', onCancel);
    element.removeEventListener('click', onClick, { capture: true });
    element.removeEventListener('contextmenu', onContextMenu);
  };
}
