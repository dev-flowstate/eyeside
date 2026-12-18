import type { Lang } from './i18n';
import { isSpeaking, onSpeakingChange } from './speech';

export type Command = 'describe' | 'read' | 'pause' | 'start' | 'urdu' | 'english' | 'settings';

// The Web Speech recognition API is not in TypeScript's DOM types; this is the part we use.
interface RecognitionAlternative {
  transcript: string;
}
interface RecognitionResult extends ArrayLike<RecognitionAlternative> {
  isFinal: boolean;
}
interface Recognition {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  start(): void;
  abort(): void;
  onresult: ((event: { resultIndex: number; results: ArrayLike<RecognitionResult> }) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
}
type RecognitionClass = new () => Recognition;

const speechWindow = window as unknown as {
  SpeechRecognition?: RecognitionClass;
  webkitSpeechRecognition?: RecognitionClass;
};
const RecognitionImpl = speechWindow.SpeechRecognition ?? speechWindow.webkitSpeechRecognition;

/**
 * Words for each command, checked in this order. Roman and Urdu script, because a ur-PK recogniser
 * writes what it hears in Urdu script ("batao" comes back as "بتاؤ").
 */
const COMMANDS: [Command, string[]][] = [
  ['describe', ['batao', 'kya hai', 'describe', "what's ahead", 'what is ahead', 'بتاؤ', 'بتاو', 'کیا ہے']],
  ['read', ['parho', 'read', 'read this', 'پڑھو', 'پڑو']],
  ['pause', ['ruko', 'stop', 'bas', 'رکو', 'روکو', 'بس', 'سٹاپ', 'اسٹاپ']],
  ['start', ['chalo', 'start', 'shuru', 'چلو', 'شروع', 'سٹارٹ', 'اسٹارٹ']],
  ['urdu', ['urdu', 'اردو']],
  ['english', ['english', 'انگلش', 'انگریزی']],
  ['settings', ['settings', 'setting', 'سیٹنگ', 'سیٹنگز', 'سیٹنگس']],
];

const MAX_FAILURES = 3;
/** Wait this long after the app stops talking before listening again, so the last word's echo is not heard. */
const LISTEN_AFTER_SPEECH_MS = 400;
const RESTART_MS = 300;
/** A listening session that ends sooner than this, without us stopping it, counts as a failure. */
const SHORT_SESSION_MS = 1000;

export function voiceSupported(): boolean {
  return RecognitionImpl !== undefined;
}

/** Loose match: whole words or phrases anywhere in what was heard, case ignored. */
export function matchCommand(heard: string): Command | null {
  const padded = ` ${heard.toLowerCase().replace(/[.,!?،۔]/g, ' ').replace(/\s+/g, ' ').trim()} `;
  for (const [command, words] of COMMANDS) {
    if (words.some((word) => padded.includes(` ${word} `))) return command;
  }
  return null;
}

/**
 * Listens for commands until the returned function is called. Pauses while the app itself is
 * talking, restarts whenever the browser ends a listening session, and calls onGiveUp once (and
 * stops) after the microphone is refused or recognition fails three times.
 */
export function startVoice(lang: Lang, onCommand: (command: Command) => void, onGiveUp: () => void): () => void {
  if (!RecognitionImpl) return () => {};
  const recognition = new RecognitionImpl();
  recognition.lang = lang === 'ur' ? 'ur-PK' : 'en-US';
  recognition.continuous = true;
  recognition.interimResults = false;
  recognition.maxAlternatives = 3;

  let stopped = false;
  let running = false;
  let abortedByUs = false;
  let startedAt = 0;
  let failures = 0;
  let timer = 0;

  const giveUp = () => {
    stopped = true;
    onGiveUp();
  };

  const listen = () => {
    if (stopped || running || isSpeaking()) return;
    try {
      recognition.start();
      running = true;
      startedAt = performance.now();
    } catch {
      // start() throws if a session is already running; onend will start the next one.
    }
  };

  const listenLater = (ms: number) => {
    clearTimeout(timer);
    timer = window.setTimeout(listen, ms);
  };

  recognition.onresult = (event) => {
    for (let i = event.resultIndex; i < event.results.length; i++) {
      const result = event.results[i];
      if (!result.isFinal) continue;
      for (let a = 0; a < result.length; a++) {
        const command = matchCommand(result[a].transcript);
        if (command) {
          failures = 0;
          onCommand(command);
          return;
        }
      }
    }
  };

  recognition.onerror = (event) => {
    if (event.error === 'no-speech' || event.error === 'aborted') return; // silence, or we stopped it
    if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
      giveUp(); // microphone refused: retrying cannot help
      return;
    }
    failures += 1; // e.g. 'network' (offline) or 'audio-capture'
    if (failures >= MAX_FAILURES) giveUp();
  };

  recognition.onend = () => {
    running = false;
    if (stopped) return;
    if (!abortedByUs && performance.now() - startedAt < SHORT_SESSION_MS) {
      failures += 1;
      if (failures >= MAX_FAILURES) {
        giveUp();
        return;
      }
    }
    abortedByUs = false;
    listenLater(RESTART_MS);
  };

  const unsubscribe = onSpeakingChange((speaking) => {
    if (speaking) {
      clearTimeout(timer);
      if (running) {
        abortedByUs = true;
        recognition.abort();
      }
    } else {
      listenLater(LISTEN_AFTER_SPEECH_MS);
    }
  });

  listen();

  return () => {
    stopped = true;
    clearTimeout(timer);
    unsubscribe();
    recognition.abort();
  };
}
