import { useEffect, useRef, useState } from 'react';
import { CameraError, grabFrame, startCamera, stopCamera, type CameraProblem } from '../lib/camera';
import { STR, show, type Lang, type Line } from '../lib/i18n';
import { onSpoken, speak, stopSpeech, type Spoken } from '../lib/speech';
import { allowScreenOff, keepScreenOn } from '../lib/wakeLock';

type CameraState = 'starting' | 'on' | CameraProblem;

const PROBLEM_TEXT: Record<CameraProblem, Line> = {
  denied: STR.cameraDenied,
  'not-found': STR.cameraNotFound,
  busy: STR.cameraBusy,
  unsupported: STR.cameraUnsupported,
  failed: STR.cameraFailed,
};

interface Props {
  lang: Lang;
  onSettings: () => void;
}

export function Guide({ lang, onSettings }: Props) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [paused, setPaused] = useState(false);
  const [hidden, setHidden] = useState(document.hidden);
  const [camera, setCamera] = useState<CameraState>('starting');
  const [attempt, setAttempt] = useState(0);
  const [caption, setCaption] = useState<Spoken | null>(null);
  const active = !paused && !hidden;

  useEffect(() => onSpoken(setCaption), []);

  useEffect(() => {
    const onVisibility = () => setHidden(document.hidden);
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, []);

  // Camera and wake lock run only while guiding and visible. Pausing, hiding the tab or
  // leaving this screen releases both; coming back starts them again.
  useEffect(() => {
    const video = videoRef.current;
    if (!active || !video) return;
    let cancelled = false;
    setCamera('starting');
    speak(STR.gettingReady, 'system');
    startCamera(video).then(
      (started) => {
        if (!started || cancelled) return;
        setCamera('on');
        speak(STR.ready, 'system');
        void keepScreenOn();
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
      stopCamera(video);
      allowScreenOff();
    };
  }, [active, attempt]);

  // TEMPORARY (Phase 2): proves the frame grab works on the phone.
  // Phase 4 sends the frame to /api/describe and speaks the AI's answer instead.
  const look = () => {
    const video = videoRef.current;
    const frame = !paused && camera === 'on' && video ? grabFrame(video) : null;
    if (!frame) {
      speak(STR.cameraOff, 'answer');
      return;
    }
    speak(STR.looking, 'answer');
    const kb = Math.round((frame.base64.length * 3) / 4 / 1024);
    speak(
      {
        en: `Photo ready: ${frame.width} by ${frame.height}, ${kb} kilobytes.`,
        ur: `تصویر تیار: ${frame.width} ضرب ${frame.height}، ${kb} کلو بائٹ۔`,
        ro: `Tasveer tayyar: ${frame.width} by ${frame.height}, ${kb} kilobyte.`,
      },
      'answer',
    );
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

  const retry = () => {
    stopSpeech();
    setAttempt((n) => n + 1);
  };

  const problem = camera === 'starting' || camera === 'on' ? null : camera;

  return (
    <>
      <video ref={videoRef} className="preview" playsInline muted aria-hidden="true" />
      <main className="guide">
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
          <button type="button" className="btn icon-btn" aria-label={show(STR.settings, lang)} onClick={onSettings}>
            <GearIcon />
          </button>
        </div>

        {problem ? (
          <>
            <p className="note note-paper problem">{show(PROBLEM_TEXT[problem], lang)}</p>
            <button type="button" className="btn btn-primary btn-big" onClick={retry}>
              {show(STR.tryAgain, lang)}
            </button>
          </>
        ) : (
          <>
            <button type="button" className="btn guide-btn" onClick={look}>
              <span className="tag corner" aria-hidden="true">
                01
              </span>
              <span className="label">{show(STR.describe, lang)}</span>
            </button>
            <button type="button" className="btn guide-btn guide-read" onClick={look}>
              <span className="tag corner" aria-hidden="true">
                02
              </span>
              <span className="label">{show(STR.read, lang)}</span>
            </button>
            <button
              type="button"
              className={`btn guide-btn ${paused ? 'guide-resume' : 'guide-pause'}`}
              onClick={togglePause}
            >
              <span className="tag corner" aria-hidden="true">
                03
              </span>
              <span className="label">{show(paused ? STR.resume : STR.pause, lang)}</span>
            </button>
          </>
        )}
      </main>
    </>
  );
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
