import { STR, type Lang, type Line } from './i18n';

export type Priority = 'hazard' | 'answer' | 'alert' | 'system';

/** One spoken line, as sent to the ARIA live regions. */
export interface Spoken {
  text: string;
  /** Language of the voice reading `text`. Roman Urdu counts as 'en', since an English voice reads it. */
  lang: Lang;
  priority: Priority;
}

interface Item extends Spoken {
  at: number;
}

const RANK: Record<Priority, number> = { system: 0, alert: 1, answer: 2, hazard: 3 };
const STALE_ALERT_MS = 2000;
// Chrome can silently drop a speak() that comes straight after cancel(), so wait this long first.
const AFTER_CANCEL_MS = 100;

const synth: SpeechSynthesis | null = 'speechSynthesis' in window ? window.speechSynthesis : null;

let lang: Lang = 'ur';
let rate = 1;
/** TalkBack mode: lines go only to the live regions and TalkBack reads them in its own voice. */
let viaScreenReader = false;
let urVoice: SpeechSynthesisVoice | null = null;
let enVoice: SpeechSynthesisVoice | null = null;
let voicesLoaded = false;
let warnedNoUrdu = false;
let queue: Item[] = [];
// Holding the utterance here also stops Chrome garbage-collecting it before onend fires.
let current: { item: Item; token: object; utterance?: SpeechSynthesisUtterance; timer: number } | null = null;
let cancelledAt = 0;
let retryTimer = 0;
let wasSpeaking = false;
const listeners = new Set<(spoken: Spoken) => void>();
const speakingListeners = new Set<(speaking: boolean) => void>();

export function initSpeech(): void {
  if (!synth) return;
  pickVoices();
  // Android often has no voices at page load; they arrive with this event.
  synth.addEventListener('voiceschanged', pickVoices);
}

/** Must be called inside the first tap handler: Chrome blocks speech until the user has tapped. */
export function unlockSpeech(): void {
  if (!synth) return;
  const silent = new SpeechSynthesisUtterance(' ');
  silent.volume = 0;
  synth.speak(silent);
}

export function configureSpeech(options: { lang: Lang; rate: number; screenReader: boolean }): void {
  lang = options.lang;
  rate = options.rate;
  if (options.screenReader && !viaScreenReader) {
    // Switching to TalkBack: stop Eyeside's own voice mid-sentence rather than talk over TalkBack.
    synth?.cancel();
  }
  viaScreenReader = options.screenReader;
}

/** Resolves once the voice list is known, or after a short wait on phones that never send voiceschanged. */
export function voicesReady(timeoutMs = 3000): Promise<void> {
  if (!synth || voicesLoaded) return Promise.resolve();
  const s = synth;
  return new Promise((resolve) => {
    const done = () => {
      s.removeEventListener('voiceschanged', check);
      clearTimeout(timer);
      resolve();
    };
    const check = () => {
      if (voicesLoaded) done();
    };
    s.addEventListener('voiceschanged', check);
    const timer = setTimeout(done, timeoutMs);
  });
}

export function hasUrduVoice(): boolean {
  return urVoice !== null;
}

/** Call when Urdu is chosen. Says once per visit that there is no Urdu voice, if that is so. */
export function warnIfNoUrduVoice(): void {
  if (warnedNoUrdu || urVoice) return;
  warnedNoUrdu = true;
  speak(STR.noUrduVoice, 'system', 'ur');
}

export function speak(line: Line, priority: Priority, inLang: Lang = lang): void {
  enqueue({ ...resolve(line, inLang), priority, at: Date.now() });
  if (current && RANK[priority] > RANK[current.item.priority]) cancelCurrent();
  next();
}

/** True while a line is being spoken or waiting in the queue. */
export function isSpeaking(): boolean {
  return current !== null || queue.length > 0;
}

/** Clears everything queued and stops the current line. */
export function stopSpeech(): void {
  queue = [];
  cancelCurrent();
}

export function onSpoken(listener: (spoken: Spoken) => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** Called with true when the app starts talking and false when it goes quiet (voice commands pause meanwhile). */
export function onSpeakingChange(listener: (speaking: boolean) => void): () => void {
  speakingListeners.add(listener);
  return () => {
    speakingListeners.delete(listener);
  };
}

function notifySpeaking(): void {
  const speaking = current !== null;
  if (speaking === wasSpeaking) return;
  wasSpeaking = speaking;
  speakingListeners.forEach((listener) => listener(speaking));
}

function pickVoices(): void {
  const voices = synth?.getVoices() ?? [];
  if (!voices.length) return;
  urVoice = findVoice(voices, ['ur-pk', 'ur']);
  enVoice = findVoice(voices, ['en-in', 'en-us', 'en']) ?? voices[0];
  voicesLoaded = true;
}

function findVoice(voices: SpeechSynthesisVoice[], prefixes: string[]): SpeechSynthesisVoice | null {
  for (const prefix of prefixes) {
    // Some Android builds report "ur_PK" instead of "ur-PK".
    const matches = voices.filter((v) => v.lang.toLowerCase().replace('_', '-').startsWith(prefix));
    // On-device voices keep working offline; network voices go silent.
    const best = matches.find((v) => v.localService) ?? matches[0];
    if (best) return best;
  }
  return null;
}

/** TalkBack uses the same text-to-speech voices, so the Urdu / Roman Urdu choice applies to it too. */
function resolve(line: Line, l: Lang): { text: string; lang: Lang } {
  if (l === 'en') return { text: line.en, lang: 'en' };
  if (urVoice) return { text: line.ur, lang: 'ur' };
  return { text: line.ro, lang: 'en' };
}

/** Keeps the queue sorted by priority, first come first served within one priority. */
function enqueue(item: Item): void {
  const i = queue.findIndex((q) => RANK[q.priority] < RANK[item.priority]);
  if (i === -1) queue.push(item);
  else queue.splice(i, 0, item);
}

function usesOwnVoice(): boolean {
  return synth !== null && !viaScreenReader;
}

function cancelCurrent(): void {
  if (!current) return;
  clearTimeout(current.timer);
  current = null;
  if (synth && usesOwnVoice()) {
    synth.cancel();
    cancelledAt = performance.now();
  }
  notifySpeaking();
}

/** Roughly how long a screen reader takes to read a line, so the queue keeps the same pace. */
function readingTimeMs(text: string): number {
  return 600 + (text.length * 70) / rate;
}

function next(): void {
  if (current) return;
  const wait = cancelledAt + AFTER_CANCEL_MS - performance.now();
  if (wait > 0) {
    if (!retryTimer) {
      retryTimer = window.setTimeout(() => {
        retryTimer = 0;
        next();
      }, wait);
    }
    return;
  }

  // An alert older than 2 s describes a scene that has already changed.
  const now = Date.now();
  queue = queue.filter((q) => q.priority !== 'alert' || now - q.at <= STALE_ALERT_MS);
  const item = queue.shift();
  if (!item) return;

  const token = {};
  const finish = () => {
    if (current?.token !== token) return;
    clearTimeout(current.timer);
    current = null;
    next();
    notifySpeaking();
  };

  if (!synth || !usesOwnVoice()) {
    // TalkBack (or a browser with no speech) reads the live region; wait about as long as that takes.
    current = { item, token, timer: window.setTimeout(finish, readingTimeMs(item.text)) };
    emit(item);
    notifySpeaking();
    return;
  }

  const utterance = new SpeechSynthesisUtterance(item.text);
  const voice = item.lang === 'ur' ? urVoice : enVoice;
  if (voice) utterance.voice = voice;
  utterance.lang = voice?.lang ?? (item.lang === 'ur' ? 'ur-PK' : 'en-US');
  utterance.rate = rate;
  utterance.onend = finish;
  utterance.onerror = finish;
  // Some Android builds lose onend now and then; without this one lost event would silence every later alert.
  const watchdog = window.setTimeout(finish, 3000 + (item.text.length * 120) / rate);

  current = { item, token, utterance, timer: watchdog };
  emit(item);
  notifySpeaking();
  synth.speak(utterance);
}

function emit({ text, lang: l, priority }: Item): void {
  listeners.forEach((listener) => listener({ text, lang: l, priority }));
}
