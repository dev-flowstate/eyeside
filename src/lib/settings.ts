import type { Lang } from './i18n';

export type SpeechSpeed = 'slow' | 'normal' | 'fast';

export interface Settings {
  lang: Lang;
  speed: SpeechSpeed;
  onboarded: boolean;
}

export const RATES: Record<SpeechSpeed, number> = { slow: 0.8, normal: 1, fast: 1.25 };

const KEY = 'eyeside.settings.v1';

const DEFAULTS: Settings = { lang: 'ur', speed: 'normal', onboarded: false };

export function loadSettings(): Settings {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? { ...DEFAULTS, ...(JSON.parse(raw) as Partial<Settings>) } : DEFAULTS;
  } catch {
    return DEFAULTS;
  }
}

export function saveSettings(settings: Settings): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(settings));
  } catch {
    // Storage can be blocked (private mode, full disk). The app still works; settings just won't persist.
  }
}
