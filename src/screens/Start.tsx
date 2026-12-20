import { Wordmark } from '../components/Wordmark';
import { STR, type Lang } from '../lib/i18n';

interface Props {
  onStart: (lang: Lang) => void;
}

/**
 * Shown on every visit: browsers block speech until the first tap, so the first screen is two
 * giant buttons that fill it. Either one starts; it also picks the language.
 */
export function Start({ onStart }: Props) {
  return (
    <main className="screen screen-fixed start">
      <div className="start-head">
        <h1>
          <Wordmark className="wordmark" />
        </h1>
        <p className="pitch">
          <span lang="ur" dir="rtl">
            {STR.pitch.ur}
          </span>
          <span lang="en" dir="ltr">
            {STR.pitch.en}
          </span>
        </p>
      </div>
      <button type="button" className="btn btn-primary btn-fill btn-giant" lang="ur" dir="rtl" onClick={() => onStart('ur')}>
        {STR.startInUrdu.ur}
      </button>
      <button type="button" className="btn btn-fill btn-giant btn-second" lang="en" dir="ltr" onClick={() => onStart('en')}>
        {STR.startInEnglish.en}
      </button>
    </main>
  );
}
