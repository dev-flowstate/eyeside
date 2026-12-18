import { createRoot } from 'react-dom/client';
import App from './App';
import { initSpeech } from './lib/speech';
import './styles.css';

initSpeech();

// StrictMode is left out on purpose: in development it runs every effect twice,
// which would speak each line twice (and, from Phase 2, start the camera twice).
createRoot(document.getElementById('root')!).render(<App />);
