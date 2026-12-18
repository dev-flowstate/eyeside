import { useEffect, useRef } from 'react';
import { STR, show, type Lang, type Line } from '../lib/i18n';
import { speak, stopSpeech } from '../lib/speech';

const POINTS: Line[] = [
  STR.privacyAccount,
  STR.privacyVideo,
  STR.privacyPhoto,
  STR.privacyGoogle,
  STR.privacyVoice,
  STR.privacyDevice,
];

interface Props {
  lang: Lang;
  onBack: () => void;
}

export function Privacy({ lang, onBack }: Props) {
  const headingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    headingRef.current?.focus();
    speak(STR.privacy, 'system');
    POINTS.forEach((point) => speak(point, 'system'));
  }, []);

  const back = () => {
    stopSpeech();
    onBack();
  };

  return (
    <main className="screen screen-fixed">
      <div className="scroll">
        <h1 className="title" ref={headingRef} tabIndex={-1}>
          {show(STR.privacy, lang)}
        </h1>
        {POINTS.map((point) => (
          <p key={point.en} className={point === STR.privacyPhoto ? 'note note-paper taped' : undefined}>
            {show(point, lang)}
          </p>
        ))}
      </div>
      <button type="button" className="btn btn-primary btn-back" onClick={back}>
        {show(STR.back, lang)}
      </button>
    </main>
  );
}
