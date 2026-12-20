import { useEffect, useRef } from 'react';
import { Wordmark } from '../components/Wordmark';
import { LANG_NAMES, STR, show, type Lang, type Line } from '../lib/i18n';
import { speak, stopSpeech, warnIfNoUrduVoice } from '../lib/speech';

interface Props {
  lang: Lang;
  onLang: (lang: Lang) => void;
  onTalkBack: (on: boolean) => void;
  /** Called from the camera button. The guide screen then asks for camera permission. */
  onDone: () => void;
}

const INTRO: Line[] = [STR.introWhat, STR.introSafety, STR.introPrivacy, STR.introStart];

function speakIntro(lang: Lang): void {
  INTRO.forEach((line) => speak(line, 'system', lang));
}

/**
 * One screen: what Eyeside does, safety and privacy, and the camera button. The language was picked
 * on the Start screen, so the camera is two taps from opening the link.
 */
export function Onboarding({ lang, onLang, onTalkBack, onDone }: Props) {
  const headingRef = useRef<HTMLHeadingElement>(null);
  const other: Lang = lang === 'ur' ? 'en' : 'ur';

  useEffect(() => {
    headingRef.current?.focus();
    if (lang === 'ur') warnIfNoUrduVoice();
    speakIntro(lang);
    // Spoken once on arrival; the buttons below repeat or switch language.
  }, []);

  const repeat = () => {
    stopSpeech();
    speakIntro(lang);
  };

  const switchLanguage = () => {
    stopSpeech();
    onLang(other);
    if (other === 'ur') warnIfNoUrduVoice();
    speakIntro(other);
  };

  const start = (talkback: boolean) => {
    stopSpeech();
    onTalkBack(talkback);
    if (talkback) speak(STR.talkbackOn, 'system');
    onDone();
  };

  return (
    <main className="screen screen-fixed">
      <div className="row row-top">
        <button type="button" className="btn btn-small" onClick={repeat}>
          {show(STR.repeat, lang)}
        </button>
        <button
          type="button"
          className="btn btn-small"
          lang={other}
          dir={other === 'ur' ? 'rtl' : 'ltr'}
          onClick={switchLanguage}
        >
          {LANG_NAMES[other]}
        </button>
      </div>
      <div className="scroll">
        <h1 ref={headingRef} tabIndex={-1}>
          <Wordmark className="wordmark wordmark-small" />
        </h1>
        <p>{show(STR.introWhat, lang)}</p>
        <p className="note">{show(STR.introSafety, lang)}</p>
        <p className="note note-quiet">{show(STR.introPrivacy, lang)}</p>
      </div>
      <button type="button" className="btn btn-primary btn-big" onClick={() => start(false)}>
        {show(STR.turnOnCamera, lang)}
      </button>
      <button type="button" className="btn btn-second" onClick={() => start(true)}>
        {show(STR.withTalkBack, lang)}
        <span className="btn-hint">{show(STR.talkbackOnly, lang)}</span>
      </button>
    </main>
  );
}
