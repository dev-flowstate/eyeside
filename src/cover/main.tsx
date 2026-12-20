import { createRoot } from 'react-dom/client';
import '../styles.css';
import './cover.css';
import { DotEye } from '../components/DotEye';
import { Wordmark } from '../components/Wordmark';

// A fixed 1600 x 1000 cover for the submission page; screenshot it at that size.
function Cover() {
  return (
    <div className="cover">
      <header className="cover-nav">
        <Wordmark className="wordmark cover-wordmark" />
        <nav className="cover-links">
          <span>Live guide</span>
          <span>Describe</span>
          <span>Read</span>
          <span>Urdu · English</span>
        </nav>
        <span className="cover-pill">Open Eyeside</span>
      </header>
      <main className="cover-stage">
        <DotEye className="cover-eye" />
        <h1 className="cover-title">
          <span className="cover-muted">Point your phone. Hear the way.</span>
          <span>A guide for people who can’t see.</span>
        </h1>
        <p className="cover-ur" lang="ur" dir="rtl">
          ان لوگوں کے لیے رہنما جو دیکھ نہیں سکتے
        </p>
        <span className="cover-pill cover-pill-big">eyeside-six.vercel.app</span>
      </main>
      <footer className="cover-foot">
        <span>Opens from a WhatsApp link. No install.</span>
        <span>Live guidance runs on the phone, even offline.</span>
        <span>[ Banao Express 2026 ]</span>
      </footer>
    </div>
  );
}

createRoot(document.getElementById('root')!).render(<Cover />);
