import type { Lang } from './i18n';

export type SpeechSpeed = 'slow' | 'normal' | 'fast';
/** How much the live guide talks. */
export type Verbosity = 'brief' | 'normal' | 'detailed';
/** auto: follow the phone (dark mode or "more contrast" turns it on). */
export type Contrast = 'auto' | 'on' | 'off';

export interface Settings {
  lang: Lang;
  /** The user runs TalkBack: Eyeside speaks through it instead of with its own voice. */
  talkback: boolean;
  speed: SpeechSpeed;
  verbosity: Verbosity;
  contrast: Contrast;
  /** Show the camera picture; detection keeps running either way. */
  preview: boolean;
  vibration: boolean;
  /** Off by default: it needs the microphone, and Chrome sends the audio to Google. */
  voice: boolean;
  /** Draw detection boxes over the camera, for judges and threshold tuning. */
  debug: boolean;
  onboarded: boolean;
}

export const RATES: Record<SpeechSpeed, number> = { slow: 0.8, normal: 1, fast: 1.25 };

const KEY = 'eyeside.settings.v1';

const DEFAULTS: Settings = {
  lang: 'ur',
  talkback: false,
  speed: 'normal',
  verbosity: 'normal',
  contrast: 'auto',
  preview: true,
  vibration: true,
  voice: false,
  debug: false,
  onboarded: false,
};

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
