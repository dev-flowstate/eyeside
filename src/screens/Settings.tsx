// Settings so far: language, contrast, debug boxes, replay intro. Phase 5 adds speech speed, verbosity,
// preview, vibration, voice commands and the privacy page.
import { useEffect, useRef } from 'react';
import { STR, show, type Lang, type Line } from '../lib/i18n';
import type { Contrast } from '../lib/settings';
import { speak, stopSpeech, warnIfNoUrduVoice } from '../lib/speech';

const NEXT_CONTRAST: Record<Contrast, Contrast> = { auto: 'on', on: 'off', off: 'auto' };
const CONTRAST_TEXT: Record<Contrast, Line> = {
  auto: STR.contrastAuto,
  on: STR.contrastOn,
  off: STR.contrastOff,
};

interface Props {
  lang: Lang;
  contrast: Contrast;
  debug: boolean;
  onLang: (lang: Lang) => void;
  onContrast: (contrast: Contrast) => void;
  onDebug: (debug: boolean) => void;
  onReplayIntro: () => void;
  onBack: () => void;
}

export function SettingsScreen({
  lang,
  contrast,
  debug,
  onLang,
  onContrast,
  onDebug,
  onReplayIntro,
  onBack,
}: Props) {
  const headingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    headingRef.current?.focus();
    speak(STR.settings, 'system');
  }, []);

  // Each control speaks its new value, so the change is confirmed without looking.
  const switchLanguage = () => {
    const other: Lang = lang === 'ur' ? 'en' : 'ur';
    stopSpeech();
    onLang(other);
    speak(STR.languageIs, 'system', other);
    if (other === 'ur') warnIfNoUrduVoice();
  };

  const cycleContrast = () => {
    const next = NEXT_CONTRAST[contrast];
    stopSpeech();
    onContrast(next);
    speak(CONTRAST_TEXT[next], 'system');
  };

  const toggleDebug = () => {
    stopSpeech();
    onDebug(!debug);
    speak(debug ? STR.debugOff : STR.debugOn, 'system');
  };

  const replayIntro = () => {
    stopSpeech();
    onReplayIntro();
  };

  const back = () => {
    stopSpeech();
    onBack();
  };

  return (
    <main className="screen">
      <h1 className="title" ref={headingRef} tabIndex={-1}>
        {show(STR.settings, lang)}
      </h1>
      <button type="button" className="btn setting" onClick={switchLanguage}>
        <span className="tag" aria-hidden="true">
          01
        </span>
        {show(STR.languageIs, lang)}
      </button>
      <button type="button" className="btn setting" onClick={cycleContrast}>
        <span className="tag" aria-hidden="true">
          02
        </span>
        {show(CONTRAST_TEXT[contrast], lang)}
      </button>
      <button type="button" className="btn setting" onClick={toggleDebug}>
        <span className="tag" aria-hidden="true">
          03
        </span>
        {show(debug ? STR.debugOn : STR.debugOff, lang)}
      </button>
      <button type="button" className="btn setting" onClick={replayIntro}>
        <span className="tag" aria-hidden="true">
          04
        </span>
        {show(STR.replayIntro, lang)}
      </button>
      <button type="button" className="btn btn-primary btn-big" onClick={back}>
        {show(STR.back, lang)}
      </button>
    </main>
  );
}
