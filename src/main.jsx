import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
// Self-hosted print-inspired type system (no external request):
//   Source Serif 4 — variable body/display serif, loaded from src/assets
//   IBM Plex Mono  — typewriter-like utility face for labels, IDs, and tags
import '@fontsource/ibm-plex-mono/latin-400.css'
import '@fontsource/ibm-plex-mono/latin-500.css'
import './index.css'
import App from './App.jsx'

const fallbackPath = sessionStorage.getItem('spa-fallback-path')

if (fallbackPath) {
  sessionStorage.removeItem('spa-fallback-path')
  window.history.replaceState(null, '', fallbackPath)
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
