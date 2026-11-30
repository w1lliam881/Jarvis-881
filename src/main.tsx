import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
// jarvis-mod-2: typsnitten ligger i appen (bara latinska tecken), så de laddas även utan Google Fonts
import '@fontsource/zen-kaku-gothic-new/latin-700.css';
import '@fontsource/familjen-grotesk/latin-400.css';
import '@fontsource/familjen-grotesk/latin-500.css';
import '@fontsource/familjen-grotesk/latin-600.css';
import '@fontsource/familjen-grotesk/latin-700.css';
import './ui/styles.css';
import { App } from './ui/App';
import { Boot } from './ui/Boot';
import { ErrorBoundary } from './ui/ErrorBoundary';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ErrorBoundary>
      <Boot>
        <App />
      </Boot>
    </ErrorBoundary>
  </StrictMode>,
);

// Offline-läsning: registrera service worker i den riktiga appen (inte i förhandsvisningen).
if ('serviceWorker' in navigator && import.meta.env.PROD && import.meta.env.MODE !== 'preview') {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  });
}
