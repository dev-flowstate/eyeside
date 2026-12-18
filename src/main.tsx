import { createRoot } from 'react-dom/client';
import App from './App';
import { initSpeech } from './lib/speech';
import './styles.css';

initSpeech();

// StrictMode is left out on purpose: in development it runs every effect twice,
// which would speak each line twice and start the camera twice.
createRoot(document.getElementById('root')!).render(<App />);

// Offline support and "Install app". Production only: in development the service worker
// would keep serving old copies of the files being edited.
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => {
      // Not fatal: the app works online without it.
    });
  });
}
