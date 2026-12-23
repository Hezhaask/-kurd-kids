import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import { App } from './App'

createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>)

if (import.meta.env.PROD) {
  addEventListener('load', () => {
    try {
      void navigator.serviceWorker?.register('./sw.js').catch(() => undefined)
    } catch {
      // Sandboxed frames forbid service workers; the app still runs online.
    }
  })
}
