import { Wordmark } from '../components/Wordmark';

interface Props {
  onStart: () => void;
}

/** Shown on every visit: browsers block speech until the first tap, so the first screen is one giant button. */
export function Start({ onStart }: Props) {
  return (
    <main className="screen screen-fixed">
      <h1>
        <Wordmark className="wordmark" />
      </h1>
      <button type="button" className="btn btn-primary btn-fill btn-giant" onClick={onStart}>
        <span lang="ur" dir="rtl">
          شروع کریں
        </span>
        <span lang="en" dir="ltr">
          Start
        </span>
      </button>
    </main>
  );
}
