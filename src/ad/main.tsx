import { createRoot } from 'react-dom/client';
import '../styles.css';
import './ad.css';
import { Ad } from './Ad';

createRoot(document.getElementById('root')!).render(<Ad />);
