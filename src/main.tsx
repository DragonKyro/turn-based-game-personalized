import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './ui/styles.css';
import { initCloud } from './net/cloud';
import { App } from './ui/App';
import { askWhichSave } from './ui/shared/Cloud';
import { audio } from './audio/sfx';
import { devStart } from './store/flow';

const describe = (s: { slots: number; chapters: number; updatedAt: number }) =>
  `${s.slots} chronicle${s.slots === 1 ? '' : 's'}, furthest ${s.chapters} chapter${s.chapters === 1 ? '' : 's'}${s.updatedAt ? `, saved ${new Date(s.updatedAt).toLocaleString()}` : ''}`;

initCloud({ onConflict: (local, remote) => askWhichSave(describe(local), describe(remote)) });

// Browsers only allow audio after a user gesture.
window.addEventListener('pointerdown', () => audio(), { once: true });

if (import.meta.env.DEV) devStart(new URLSearchParams(location.search));

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
