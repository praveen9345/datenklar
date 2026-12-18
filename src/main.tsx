import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { setActiveLocale } from './i18n/index';
import './index.css';
import App from './App';

async function bootstrap() {
  const locale = window.location.pathname.startsWith('/en') ? 'en-GB' : 'de-DE';
  await setActiveLocale(locale);
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <App />
    </StrictMode>
  );
}

void bootstrap();
