import { useEffect, useRef, useState } from 'react';
import { DotEye } from '../components/DotEye';
import { Wordmark } from '../components/Wordmark';

interface Scene {
  kicker?: string;
  title: string;
  sub?: string;
  /** Lines Eyeside itself would say, shown as speech pills. */
  quotes?: string[];
  /** How wide the dot-matrix eye is open: shut while the problem is told, open once Eyeside arrives. */
  eye?: number;
  voice: string;
  ms: number;
}

// First why it is needed, then what Eyeside is.
const SCENES: Scene[] = [
  {
    kicker: 'Why',
    title: 'Millions of people in Pakistan live with blindness or low vision.',
    eye: 0.06,
    voice: 'Millions of people in Pakistan live with blindness or low vision.',
    ms: 4000,
  },
  {
    title: 'An open drain. A step. A motorbike passing close.',
    sub: 'On every walk, danger comes without warning.',
    eye: 0.06,
    voice: 'An open drain. A step. A motorbike passing close. On every walk, danger comes without warning.',
    ms: 4500,
  },
  {
    title: 'The apps that could help need an install and an account.',
    sub: 'Few speak Urdu. None know our bank notes or our medicines.',
    eye: 0.06,
    voice: 'The apps that could help need an install and an account. Few speak Urdu, and none know our bank notes or our medicines.',
    ms: 5000,
  },
  {
    kicker: 'Introducing',
    title: 'Eyeside',
    sub: 'A guide for people who can’t see.',
    eye: 1,
    voice: 'Introducing Eyeside. A guide for people who can’t see.',
    ms: 3500,
  },
  {
    title: 'It opens from a WhatsApp link.',
    sub: 'No install. No account. Free.',
    quotes: ['eyeside-six.vercel.app'],
    voice: 'It opens from a WhatsApp link. No install, no account, and it’s free.',
    ms: 3500,
  },
  {
    title: 'Point the phone ahead. It tells you what’s there.',
    quotes: ['“Chair, ahead, close.”'],
    sub: 'In Urdu or English, with a buzz that grows as you get closer.',
    voice: 'Point the phone ahead, and it tells you what’s there. Chair, ahead, close.',
    ms: 4500,
  },
  {
    title: 'Tap Describe. Tap Read.',
    quotes: ['“Stairs at 12 o’clock, three steps ahead.”', '“Five hundred rupee note.”'],
    voice: 'Tap Describe to hear the scene. Tap Read for signs, bank notes and medicine boxes.',
    ms: 5000,
  },
  {
    title: 'Live guidance works offline.',
    sub: 'The video never leaves the phone.',
    voice: 'Live guidance works offline, and the video never leaves your phone.',
    ms: 3500,
  },
  {
    kicker: 'Eyeside',
    title: 'Open it. Point it. Hear the way.',
    quotes: ['eyeside-six.vercel.app'],
    sub: 'Use it alongside a white cane or a guide.',
    eye: 1,
    voice: 'Eyeside. Open it, point it, hear the way. Use it alongside your cane or a guide.',
    ms: 4500,
  },
];

const sleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));
const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function englishVoice(): SpeechSynthesisVoice | undefined {
  const voices = window.speechSynthesis?.getVoices() ?? [];
  for (const prefix of ['en-in', 'en-gb', 'en-us', 'en']) {
    const match = voices.find((v) => v.lang.toLowerCase().replace('_', '-').startsWith(prefix));
    if (match) return match;
  }
  return undefined;
}

/** Speaks one line and resolves when it ends (or after a watchdog, since some phones lose onend). */
function say(text: string): Promise<void> {
  const synth = window.speechSynthesis;
  if (!synth) return Promise.resolve();
  return new Promise((resolve) => {
    const u = new SpeechSynthesisUtterance(text);
    const voice = englishVoice();
    if (voice) u.voice = voice;
    u.lang = voice?.lang ?? 'en-US';
    u.rate = 1;
    const timer = setTimeout(resolve, 3000 + text.length * 90);
    u.onend = u.onerror = () => {
      clearTimeout(timer);
      resolve();
    };
    synth.speak(u);
  });
}

export function Ad() {
  const [phase, setPhase] = useState<'ready' | 'playing' | 'done'>('ready');
  const [index, setIndex] = useState(0);
  const [eye, setEye] = useState(0.06);
  const run = useRef(0);

  const scene = SCENES[index];
  const target = scene.eye ?? 1;

  // Open (or shut) the eye smoothly when a scene asks for a new width.
  useEffect(() => {
    if (reducedMotion()) {
      setEye(target);
      return;
    }
    let frame = 0;
    const from = eye;
    const start = performance.now();
    const step = (now: number) => {
      const t = Math.min(1, (now - start) / 900);
      setEye(from + (target - from) * (1 - (1 - t) ** 3));
      if (t < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
    // Runs only when the target changes; `eye` is the starting point, read once.
  }, [target]);

  const play = async (withVoice: boolean) => {
    const id = ++run.current;
    window.speechSynthesis?.cancel();
    setPhase('playing');
    for (let i = 0; i < SCENES.length; i++) {
      if (run.current !== id) return;
      setIndex(i);
      await Promise.all([sleep(SCENES[i].ms), withVoice ? say(SCENES[i].voice) : Promise.resolve()]);
      await sleep(350);
    }
    if (run.current === id) setPhase('done');
  };

  useEffect(
    () => () => {
      run.current += 1;
      window.speechSynthesis?.cancel();
    },
    [],
  );

  return (
    <div className="ad">
      {phase !== 'ready' && (
        <div className="ad-progress" style={{ width: `${((index + 1) / SCENES.length) * 100}%` }} aria-hidden="true" />
      )}

      <header className="ad-nav">
        <Wordmark className="wordmark ad-wordmark" />
        <a className="btn btn-primary pill ad-try" href="/">
          Try Eyeside
        </a>
      </header>

      {phase === 'ready' ? (
        <main className="ad-stage ad-enter">
          <DotEye className="ad-eye" open={1} />
          <h1 className="ad-title">A guide for people who can’t see.</h1>
          <p className="ad-sub">A short film about Eyeside.</p>
          <div className="ad-actions">
            <button type="button" className="btn btn-primary pill ad-btn" onClick={() => void play(true)}>
              Play with sound
            </button>
            <button type="button" className="btn pill ad-btn" onClick={() => void play(false)}>
              Play silently
            </button>
          </div>
        </main>
      ) : (
        <main className="ad-stage" aria-live="polite">
          <div key={index} className="ad-scene ad-enter">
            {scene.eye !== undefined && <DotEye className="ad-eye" open={eye} />}
            {scene.kicker && <p className="ad-kicker">{scene.kicker}</p>}
            <h1 className={scene.title === 'Eyeside' ? 'ad-title ad-title-hero' : 'ad-title'}>{scene.title}</h1>
            {scene.quotes && (
              <div className="ad-quotes">
                {scene.quotes.map((q) => (
                  <span key={q} className="ad-chip">
                    {q}
                  </span>
                ))}
              </div>
            )}
            {scene.sub && <p className="ad-sub">{scene.sub}</p>}
          </div>
          {phase === 'done' && (
            <div className="ad-actions ad-enter">
              <button type="button" className="btn pill ad-btn" onClick={() => void play(true)}>
                Replay
              </button>
              <a className="btn btn-primary pill ad-btn" href="/">
                Open Eyeside
              </a>
            </div>
          )}
        </main>
      )}

      <footer className="ad-foot" aria-hidden="true">
        <span>Made for Pakistan</span>
        <span>{phase === 'ready' ? '[ Press play ]' : `[ ${String(index + 1).padStart(2, '0')} / ${SCENES.length} ]`}</span>
      </footer>
    </div>
  );
}
