import { useEffect, useRef, useState } from 'react';
import { Wordmark } from '../components/Wordmark';
import { LANG_NAMES, STR, show, type Lang, type Line } from '../lib/i18n';
import { speak, stopSpeech, warnIfNoUrduVoice } from '../lib/speech';

interface Props {
  lang: Lang;
  onLang: (lang: Lang) => void;
  onTalkBack: (on: boolean) => void;
  /** Called after the camera explanation. The guide screen then asks for camera permission. */
  onDone: () => void;
}

const INTRO: Line[] = [STR.introWhat, STR.introSafety, STR.introPrivacy, STR.introHint];

function speakIntro(lang: Lang): void {
  INTRO.forEach((line) => speak(line, 'system', lang));
}

export function Onboarding({ lang, onLang, onTalkBack, onDone }: Props) {
  const [step, setStep] = useState<'language' | 'talkback' | 'intro' | 'camera'>('language');
  const headingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    // The user has not chosen yet, so ask in both languages, each half in its own voice.
    speak(STR.langPrompt, 'system', 'ur');
    speak(STR.langPrompt, 'system', 'en');
  }, []);

  // Screen readers lose their place when a screen is swapped; put focus on the new heading.
  useEffect(() => {
    headingRef.current?.focus();
  }, [step]);

  const choose = (chosen: Lang) => {
    stopSpeech();
    onLang(chosen);
    if (chosen === 'ur') warnIfNoUrduVoice();
    speak(STR.talkbackQuestion, 'system', chosen);
    setStep('talkback');
  };

  // Asked before the long introduction, so that it is already read the right way: by TalkBack,
  // or by Eyeside's own voice, never both at once.
  const answerTalkBack = (on: boolean) => {
    stopSpeech();
    onTalkBack(on);
    if (on) speak(STR.talkbackOn, 'system');
    speakIntro(lang);
    setStep('intro');
  };

  if (step === 'language') {
    return (
      <main className="screen screen-fixed">
        <h1 className="sr-only" ref={headingRef} tabIndex={-1}>
          <span lang="ur">{STR.chooseLanguage.ur}</span> / <span lang="en">{STR.chooseLanguage.en}</span>
        </h1>
        <button
          type="button"
          className="btn btn-yellow btn-fill btn-giant"
          lang="ur"
          dir="rtl"
          onClick={() => choose('ur')}
        >
          <span className="tag corner" aria-hidden="true">
            UR
          </span>
          {LANG_NAMES.ur}
        </button>
        <button
          type="button"
          className="btn btn-blue btn-fill btn-giant"
          lang="en"
          dir="ltr"
          onClick={() => choose('en')}
        >
          <span className="tag corner" aria-hidden="true">
            EN
          </span>
          {LANG_NAMES.en}
        </button>
      </main>
    );
  }

  if (step === 'talkback') {
    return (
      <main className="screen screen-fixed">
        <h1 className="title" ref={headingRef} tabIndex={-1}>
          {show(STR.talkbackTitle, lang)}
        </h1>
        <button type="button" className="btn btn-yellow btn-fill btn-giant" onClick={() => answerTalkBack(true)}>
          {show(STR.yes, lang)}
          <span className="btn-hint">{show(STR.talkbackOnly, lang)}</span>
        </button>
        <button type="button" className="btn btn-blue btn-fill btn-giant" onClick={() => answerTalkBack(false)}>
          {show(STR.no, lang)}
        </button>
      </main>
    );
  }

  if (step === 'camera') {
    const finish = () => {
      stopSpeech();
      onDone();
    };
    return (
      <main className="screen screen-fixed">
        <div className="scroll">
          <h1 ref={headingRef} tabIndex={-1}>
            <Wordmark className="wordmark wordmark-small" />
          </h1>
          <p className="note note-paper taped">{show(STR.cameraExplain, lang)}</p>
        </div>
        <button type="button" className="btn btn-primary btn-big" onClick={finish}>
          {show(STR.turnOnCamera, lang)}
        </button>
      </main>
    );
  }

  const other: Lang = lang === 'ur' ? 'en' : 'ur';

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

  const toCamera = () => {
    stopSpeech();
    speak(STR.cameraExplain, 'system');
    setStep('camera');
  };

  return (
    <main className="screen screen-fixed">
      <div className="scroll">
        <h1 ref={headingRef} tabIndex={-1}>
          <Wordmark className="wordmark wordmark-small" />
        </h1>
        <p>{show(STR.introWhat, lang)}</p>
        <p className="note taped">{show(STR.introSafety, lang)}</p>
        <p className="note note-green">{show(STR.introPrivacy, lang)}</p>
        <p>{show(STR.introHint, lang)}</p>
      </div>
      <div className="row">
        <button type="button" className="btn" onClick={repeat}>
          {show(STR.repeat, lang)}
        </button>
        <button
          type="button"
          className="btn btn-blue"
          lang={other}
          dir={other === 'ur' ? 'rtl' : 'ltr'}
          onClick={switchLanguage}
        >
          {LANG_NAMES[other]}
        </button>
      </div>
      <button type="button" className="btn btn-primary btn-big" onClick={toCamera}>
        {show(STR.next, lang)}
      </button>
    </main>
  );
}
