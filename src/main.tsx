import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import { App } from './app/App'

const CANONICAL_HOST = 'chupifriends.online';
const FIREBASE_HOSTS = new Set(['chupifriends.web.app', 'chupifriends.firebaseapp.com']);

if (import.meta.env.PROD && FIREBASE_HOSTS.has(window.location.hostname)) {
  const canonicalUrl = new URL(window.location.href);
  canonicalUrl.hostname = CANONICAL_HOST;
  window.location.replace(canonicalUrl);
} else {
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <App />
    </StrictMode>,
  )
}
