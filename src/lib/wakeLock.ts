let sentinel: WakeLockSentinel | null = null;
let wanted = false;

/**
 * Keeps the screen on while guiding. The browser drops the lock whenever the tab is hidden,
 * so call this again each time guiding resumes.
 */
export async function keepScreenOn(): Promise<void> {
  wanted = true;
  if (!('wakeLock' in navigator) || sentinel) return;
  try {
    const lock = await navigator.wakeLock.request('screen');
    if (!wanted) {
      void lock.release(); // allowScreenOff() was called while we were waiting.
      return;
    }
    sentinel = lock;
    lock.addEventListener('release', () => {
      if (sentinel === lock) sentinel = null;
    });
  } catch {
    // Refused (battery saver, or the tab is not visible). Guiding still works; the screen may dim.
  }
}

export function allowScreenOff(): void {
  wanted = false;
  void sentinel?.release();
  sentinel = null;
}
