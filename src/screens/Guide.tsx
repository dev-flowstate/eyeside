import { useEffect, useRef, useState } from 'react';
import { askAi, PHOTO_LONG_SIDE, type AiError, type AiMode, type Seen } from '../lib/ai';
import { Announcer } from '../lib/announcer';
import {
  CameraError,
  frameBrightness,
  grabFrame,
  startCamera,
  stopCamera,
  type CameraProblem,
} from '../lib/camera';
import { Dial } from '../components/Dial';
import type { Detection, Detector } from '../lib/detector';
import { attachGestures } from '../lib/gestures';
import { vibrate } from '../lib/haptics';
import { alertLine, LANG_NAMES, STR, show, type Lang, type Line } from '../lib/i18n';
import { clearOverlay, drawOverlay } from '../lib/overlay';
import type { Verbosity } from '../lib/settings';
import { placeAll, TUNING, type Placed } from '../lib/spatial';
import { isSpeaking, onSpoken, speak, stopSpeech, type Spoken } from '../lib/speech';
import { startVoice, type Command } from '../lib/voice';
import { allowScreenOff, keepScreenOn } from '../lib/wakeLock';

type CameraState = 'starting' | 'on' | CameraProblem;
type ButtonAction = 'describe' | 'read' | 'pause';

/** About 3 detections a second: enough to walk by, light on battery and heat. */
const DETECT_EVERY_MS = 330;
/** Two taps this close together, anywhere, mean Describe. */
const DOUBLE_TAP_MS = 300;
/** Check brightness on every 3rd detection (about once a second); warn at most this often. */
const BRIGHTNESS_EVERY_N_FRAMES = 3;
const DARK_REPEAT_MS = 20_000;

/**
 * ?demo in the address: no camera, sample objects move around the dial. For a laptop with no
 * camera (judges, screenshots). Nothing is spoken about them and Describe/Read stay off.
 */
const DEMO = new URLSearchParams(window.location.search).has('demo');

function demoItems(t: number): Placed[] {
  const W = 720;
  const H = 1280;
  const box = (label: string, across: number, heightShare: number): Detection => {
    const h = heightShare * H;
    const w = h * 0.45;
    return { label, score: 0.9, bbox: [across * W - w / 2, H * 0.55 - h / 2, w, h] };
  };
  const s = t / 1000;
  return placeAll(
    [
      box('person', 0.5 + 0.32 * Math.sin(s / 2.2), 0.22 + 0.2 * (0.5 + 0.5 * Math.sin(s / 3))),
      box('chair', 0.18, 0.28),
      box('car', 0.86, 0.12),
    ],
    W,
    H,
  );
}

const PROBLEM_TEXT: Record<CameraProblem, Line> = {
  denied: STR.cameraDenied,
  'not-found': STR.cameraNotFound,
  busy: STR.cameraBusy,
  unsupported: STR.cameraUnsupported,
  failed: STR.cameraFailed,
  lost: STR.cameraLost,
};

const AI_ERROR_TEXT: Record<AiError, Line> = {
  busy: STR.aiBusy,
  offline: STR.aiOffline,
  failed: STR.aiFailed,
};

interface Props {
  lang: Lang;
  verbosity: Verbosity;
  debug: boolean;
  preview: boolean;
  voice: boolean;
  /** TalkBack owns touch: no gestures, and no waiting for a possible double tap. */
  talkback: boolean;
  onLang: (lang: Lang) => void;
  onSettings: () => void;
}

export function Guide({ lang, verbosity, debug, preview, voice, talkback, onLang, onSettings }: Props) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const overlayRef = useRef<HTMLCanvasElement>(null);
  const mainRef = useRef<HTMLElement>(null);
  const [paused, setPaused] = useState(false);
  const [hidden, setHidden] = useState(document.hidden);
  const [camera, setCamera] = useState<CameraState>('starting');
  const [attempt, setAttempt] = useState(0);
  const [caption, setCaption] = useState<Spoken | null>(null);
  /** What the dial shows: the latest detections. */
  const [seenNow, setSeenNow] = useState<Placed[]>([]);
  // While Describe/Read waits for the AI, ordinary live alerts hold off (hazards still cut in).
  const askingRef = useRef(false);
  // Bumped on pause or leaving, so an answer that arrives late is not spoken.
  const askIdRef = useRef(0);
  /** The latest detections and when they were made, for Describe and the on-screen dial. */
  const latestRef = useRef<{ at: number; items: Placed[] }>({ at: 0, items: [] });
  const lastTapRef = useRef(0);
  const pendingTapRef = useRef(0);
  const active = !paused && !hidden;

  useEffect(() => onSpoken(setCaption), []);

  useEffect(() => {
    const onVisibility = () => setHidden(document.hidden);
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, []);

  useEffect(() => () => clearTimeout(pendingTapRef.current), []);

  // Camera, detection and wake lock run only while guiding and visible. Pausing, hiding the tab
  // or leaving this screen stops all three; coming back starts them again.
  useEffect(() => {
    const video = videoRef.current;
    const overlay = overlayRef.current;
    if (!active || !video) return;
    if (DEMO) {
      setCamera('on');
      setCaption({ text: 'Demo: sample objects, no camera', lang: 'en', priority: 'system' });
      const timer = window.setInterval(() => setSeenNow(demoItems(performance.now())), 330);
      return () => {
        window.clearInterval(timer);
        setSeenNow([]);
      };
    }
    let cancelled = false;
    // Turned off if detection fails or the camera is lost; the rest of this run stays as it is.
    let detecting = true;
    let frame = 0;

    setCamera('starting');
    speak(STR.gettingReady, 'system');
    // Imported lazily so the first screen stays light on 3G. Usually already loading since the Start tap.
    const detectorModule = import('../lib/detector');
    const detectorReady = detectorModule.then((m) => m.loadDetector());
    detectorReady.catch(() => {}); // Reported below, once the camera is on.

    const runDetection = (detector: Detector) => {
      const announcer = new Announcer();
      let lastRun = -Infinity;
      let busy = false;
      let runs = 0;
      let lastDarkWarning = -Infinity;
      const tick = (now: number) => {
        if (cancelled || !detecting) return;
        frame = requestAnimationFrame(tick);
        if (busy || now - lastRun < DETECT_EVERY_MS) return; // skip a cycle while the last one runs
        lastRun = now;
        busy = true;
        detector.detect(video).then(
          (found) => {
            busy = false;
            if (cancelled) return;
            const items = placeAll(found, video.videoWidth, video.videoHeight);
            latestRef.current = { at: performance.now(), items };
            setSeenNow(items);
            if (overlay) drawOverlay(overlay, video, items);
            announce(announcer, items, now, verbosity, askingRef.current);

            runs += 1;
            if (runs % BRIGHTNESS_EVERY_N_FRAMES === 0 && now - lastDarkWarning > DARK_REPEAT_MS) {
              const brightness = frameBrightness(video);
              if (brightness !== null && brightness < TUNING.darkBelow) {
                lastDarkWarning = now;
                speak(STR.tooDark, 'system');
              }
            }
          },
          () => {
            // The GPU gave up (e.g. WebGL context lost). Stop detecting and say how to retry, rather
            // than fail silently. The camera stays on, so Describe and Read keep working, and
            // Pause then Start loads the model afresh.
            if (cancelled) return;
            detecting = false;
            void detectorModule.then((m) => m.forgetDetector());
            speak(STR.modelFailed, 'system');
          },
        );
      };
      frame = requestAnimationFrame(tick);
    };

    const onLost = () => {
      if (cancelled) return;
      detecting = false;
      setCamera('lost');
      speak(STR.cameraLost, 'system');
    };

    startCamera(video, onLost).then(
      async (started) => {
        if (!started || cancelled) return;
        setCamera('on');
        void keepScreenOn();
        let detector: Detector;
        try {
          detector = await detectorReady;
        } catch {
          if (!cancelled) speak(STR.modelFailed, 'system');
          return;
        }
        if (cancelled) return;
        speak(STR.ready, 'system');
        runDetection(detector);
      },
      (err: unknown) => {
        if (cancelled) return;
        const problem = err instanceof CameraError ? err.problem : 'failed';
        setCamera(problem);
        speak(PROBLEM_TEXT[problem], 'system');
      },
    );

    return () => {
      cancelled = true;
      cancelAnimationFrame(frame);
      stopCamera(video);
      allowScreenOff();
      if (overlay) clearOverlay(overlay);
      setSeenNow([]);
      askIdRef.current += 1;
      askingRef.current = false;
    };
  }, [active, attempt, verbosity, debug]);

  /** Describe or Read: one frame to the AI, then speak its answer. */
  const ask = async (mode: AiMode) => {
    if (askingRef.current) {
      speak(STR.looking, 'answer'); // a second request while waiting: reassure, don't send again
      return;
    }
    const video = videoRef.current;
    const frame = !paused && camera === 'on' && video ? grabFrame(video, PHOTO_LONG_SIDE[mode]) : null;
    if (!frame) {
      speak(STR.cameraOff, 'answer');
      return;
    }
    const id = ++askIdRef.current;
    askingRef.current = true;
    stopSpeech();
    speak(STR.looking, 'answer');

    // Positions measured on the phone, so the AI names real clock directions, not a guess.
    const latest = latestRef.current;
    const seen: Seen[] =
      mode === 'describe' && performance.now() - latest.at < 1500
        ? [...latest.items]
            .sort((a, b) => b.priority - a.priority)
            .slice(0, 8)
            .map((item) => ({ label: item.label, clock: item.direction, steps: item.steps }))
        : [];
    const result = await askAi(mode, lang, frame.base64, seen);
    if (id !== askIdRef.current) return; // paused or left while waiting
    // Ordinary alerts can resume now: they still wait until the answer below has been spoken.
    askingRef.current = false;
    if (result.ok) speak({ en: result.text, ur: result.text, ro: result.text }, 'answer');
    else speak(AI_ERROR_TEXT[result.error], 'answer');
  };

  const togglePause = () => {
    stopSpeech();
    if (paused) {
      setPaused(false); // The camera effect then says "Getting ready" and "Ready".
    } else {
      setPaused(true);
      speak(STR.paused, 'system');
    }
  };

  /**
   * The three big buttons. Two taps within 300 ms anywhere mean Describe, so Read and Pause wait
   * that long before acting, in case a second tap is coming. Describe acts at once: a second tap
   * would ask for the same thing.
   */
  const tap = (action: ButtonAction) => {
    if (talkback) {
      // TalkBack's own double tap is one activation; act at once.
      if (action === 'pause') togglePause();
      else void ask(action);
      return;
    }
    const now = performance.now();
    const isSecondTap = now - lastTapRef.current < DOUBLE_TAP_MS;
    lastTapRef.current = isSecondTap ? 0 : now; // a third tap starts a new pair
    clearTimeout(pendingTapRef.current);
    if (isSecondTap) {
      if (!askingRef.current) void ask('describe');
      return;
    }
    if (action === 'describe') {
      void ask('describe');
      return;
    }
    pendingTapRef.current = window.setTimeout(
      () => (action === 'read' ? void ask('read') : togglePause()),
      DOUBLE_TAP_MS,
    );
  };

  const runCommand = (command: Command) => {
    vibrate('tap');
    switch (command) {
      case 'describe':
      case 'read':
        void ask(command);
        return;
      case 'pause':
        if (paused) speak(STR.paused, 'system');
        else togglePause();
        return;
      case 'start':
        if (paused) togglePause();
        else speak(STR.ready, 'system');
        return;
      case 'urdu':
      case 'english': {
        const next: Lang = command === 'urdu' ? 'ur' : 'en';
        stopSpeech();
        if (next !== lang) onLang(next);
        speak(STR.languageIs, 'system', next);
        return;
      }
      case 'settings':
        onSettings();
        return;
    }
  };

  // Gestures and voice are set up once per mount but must call the latest handlers.
  const latest = useRef({ ask, togglePause, runCommand });
  useEffect(() => {
    latest.current = { ask, togglePause, runCommand };
  });

  useEffect(() => {
    const main = mainRef.current;
    if (!main || talkback) return;
    return attachGestures(main, {
      onLongPress: () => {
        vibrate('tap');
        void latest.current.ask('read');
      },
      onTwoFingerTap: () => {
        vibrate('tap');
        latest.current.togglePause();
      },
    });
  }, [talkback]);

  useEffect(() => {
    if (!voice) return;
    return startVoice(
      lang,
      (command) => latest.current.runCommand(command),
      () => speak(STR.voiceGaveUp, 'system'),
    );
  }, [voice, lang]);

  const retry = () => {
    stopSpeech();
    setAttempt((n) => n + 1);
  };

  const problem = camera === 'starting' || camera === 'on' ? null : camera;
  const otherLang: Lang = lang === 'ur' ? 'en' : 'ur';

  return (
    <>
      <video
        ref={videoRef}
        className={preview ? 'preview' : 'preview preview-off'}
        playsInline
        muted
        aria-hidden="true"
      />
      {debug && <canvas ref={overlayRef} className="overlay" aria-hidden="true" />}
      <main className="guide" ref={mainRef}>
        <div className="guide-top">
          {/* Visual copy of the last spoken line, for low vision and onlookers. Screen readers already get it from the live regions. */}
          <p
            className="caption"
            aria-hidden="true"
            lang={caption?.lang}
            dir={caption?.lang === 'ur' ? 'rtl' : 'ltr'}
          >
            {caption?.text}
          </p>
          <button
            type="button"
            className="btn icon-btn lang-btn"
            lang={otherLang}
            dir={otherLang === 'ur' ? 'rtl' : 'ltr'}
            onClick={() => runCommand(otherLang === 'ur' ? 'urdu' : 'english')}
          >
            {LANG_NAMES[otherLang]}
          </button>
          <button type="button" className="btn icon-btn" aria-label={show(STR.settings, lang)} onClick={onSettings}>
            <GearIcon />
          </button>
        </div>

        {problem ? (
          <>
            <p className="note problem">{show(PROBLEM_TEXT[problem], lang)}</p>
            <button type="button" className="btn btn-primary btn-big" onClick={retry}>
              {show(STR.tryAgain, lang)}
            </button>
            {(problem === 'not-found' || problem === 'unsupported') && (
              <a className="btn btn-second" href="/?demo">
                {show(STR.seeDemo, lang)}
              </a>
            )}
          </>
        ) : (
          <>
            <button type="button" className="btn guide-btn guide-describe" onClick={() => tap('describe')}>
              <Dial items={seenNow} lang={lang} paused={paused || camera !== 'on'} />
              <span className="label">{show(STR.describe, lang)}</span>
            </button>
            <div className="guide-row">
              <button type="button" className="btn guide-btn guide-read" onClick={() => tap('read')}>
                <span className="label">{show(STR.read, lang)}</span>
              </button>
              <button
                type="button"
                className={`btn guide-btn ${paused ? 'guide-resume' : 'guide-pause'}`}
                onClick={() => tap('pause')}
              >
                <span className="label">{show(paused ? STR.resume : STR.pause, lang)}</span>
              </button>
            </div>
          </>
        )}
      </main>
    </>
  );
}

/** Speaks and vibrates whatever the announcer says is due in this frame. */
function announce(announcer: Announcer, items: Placed[], now: number, verbosity: Verbosity, asking: boolean): void {
  const due = announcer.observe(items, now, verbosity);
  // While anything is being said, or Describe/Read is waiting for the AI, only hazards may cut in.
  // The rest waits for a quiet frame, so nothing is marked as said and then dropped unheard.
  const toSay = asking || isSpeaking() ? due.filter((item) => item.hazard) : due;
  announcer.markSaid(toSay, now);
  for (const item of toSay) {
    speak(alertLine(item.label, item.direction, item.steps, item.hazard), item.hazard ? 'hazard' : 'alert');
    vibrate(item.hazard ? 'hazard' : item.distance);
  }
}

function GearIcon() {
  return (
    <svg viewBox="0 0 24 24" width="36" height="36" aria-hidden="true" focusable="false">
      <g fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
        <circle cx="12" cy="12" r="3.5" />
        <circle cx="12" cy="12" r="7" />
        <path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9 7 7M17 17l2.1 2.1M4.9 19.1 7 17M17 7l2.1-2.1" />
      </g>
    </svg>
  );
}
