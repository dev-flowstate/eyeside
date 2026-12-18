// Basic settings for Phase 2 (language, replay intro). Phase 5 adds speech speed, verbosity,
// high contrast, preview, vibration, voice commands, debug boxes and the privacy page.
import { useEffect, useRef } from 'react';
import { STR, show, type Lang } from '../lib/i18n';
import { speak, stopSpeech, warnIfNoUrduVoice } from '../lib/speech';

interface Props {
  lang: Lang;
  onLang: (lang: Lang) => void;
  onReplayIntro: () => void;
  onBack: () => void;
}

export function SettingsScreen({ lang, onLang, onReplayIntro, onBack }: Props) {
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
      <button type="button" className="btn" onClick={switchLanguage}>
        {show(STR.languageIs, lang)}
      </button>
      <button type="button" className="btn" onClick={replayIntro}>
        {show(STR.replayIntro, lang)}
      </button>
      <button type="button" className="btn btn-primary btn-big" onClick={back}>
        {show(STR.back, lang)}
      </button>
    </main>
  );
}
