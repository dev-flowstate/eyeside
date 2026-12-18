// TEMPORARY (Phase 1): buttons to hear the speech queue's priorities on a real phone.
// Phase 2 replaces this whole file with the real guide screen (camera, Describe, Read, Pause).
import { useEffect, useState } from 'react';
import { LANG_NAMES, STR, show, type Lang, type Line } from '../lib/i18n';
import { onSpoken, speak, stopSpeech, type Spoken } from '../lib/speech';

const TEST_ALERTS: Line[] = [
  { en: 'Chair, ahead, near', ur: 'کرسی، سامنے، قریب', ro: 'Kursi, saamne, qareeb' },
  { en: 'Table, right, far', ur: 'میز، دائیں، دور', ro: 'Mez, daayen, door' },
  { en: 'Bottle, left, near', ur: 'بوتل، بائیں، قریب', ro: 'Botal, baayen, qareeb' },
  { en: 'Bicycle, ahead, far', ur: 'سائیکل، سامنے، دور', ro: 'Cycle, saamne, door' },
  { en: 'Dog, left, close', ur: 'کتا، بائیں، بالکل قریب', ro: 'Kutta, baayen, bilkul qareeb' },
];

const TEST_ANSWER: Line = {
  en: 'This is a long description. In a moment a person will step in front, and this sentence should stop at once.',
  ur: 'یہ ایک لمبا جواب ہے۔ ابھی ایک آدمی سامنے آئے گا، اور یہ جملہ فوراً رک جانا چاہیے۔',
  ro: 'Yeh ek lamba jawab hai. Abhi ek aadmi saamne aayega, aur yeh jumla foran ruk jana chahiye.',
};

const TEST_HAZARD: Line = { en: 'Person, ahead, close', ur: 'آدمی، سامنے، بالکل قریب', ro: 'Aadmi, saamne, bilkul qareeb' };

const LABELS = {
  alerts: { en: 'Test: 5 alerts', ur: 'ٹیسٹ: پانچ الرٹ', ro: '' },
  hazard: { en: 'Test: hazard interrupts', ur: 'ٹیسٹ: خطرہ بیچ میں', ro: '' },
} satisfies Record<string, Line>;

interface Props {
  lang: Lang;
  onLang: (lang: Lang) => void;
  onReplayIntro: () => void;
}

export function Guide({ lang, onLang, onReplayIntro }: Props) {
  const [last, setLast] = useState<Spoken | null>(null);

  useEffect(() => onSpoken(setLast), []);

  useEffect(() => {
    speak(STR.ready, 'system');
  }, []);

  const other: Lang = lang === 'ur' ? 'en' : 'ur';

  const testAlerts = () => TEST_ALERTS.forEach((line) => speak(line, 'alert'));

  const testHazard = () => {
    speak(TEST_ANSWER, 'answer');
    window.setTimeout(() => speak(TEST_HAZARD, 'hazard'), 1500);
  };

  const switchLanguage = () => {
    stopSpeech();
    onLang(other);
    speak(STR.ready, 'system', other);
  };

  const replayIntro = () => {
    stopSpeech();
    onReplayIntro();
  };

  return (
    <main className="screen">
      <h1 className="title" lang="en" dir="ltr">
        Eyeside · Phase 1 speech check
      </h1>
      <p className="spoken" lang={last?.lang} dir={last?.lang === 'ur' ? 'rtl' : 'ltr'}>
        {last?.text ?? '…'}
      </p>
      <button type="button" className="btn btn-primary" onClick={testAlerts}>
        {show(LABELS.alerts, lang)}
      </button>
      <button type="button" className="btn btn-primary" onClick={testHazard}>
        {show(LABELS.hazard, lang)}
      </button>
      <button type="button" className="btn" lang={other} dir={other === 'ur' ? 'rtl' : 'ltr'} onClick={switchLanguage}>
        {LANG_NAMES[other]}
      </button>
      <button type="button" className="btn" onClick={replayIntro}>
        {show(STR.replayIntro, lang)}
      </button>
    </main>
  );
}
