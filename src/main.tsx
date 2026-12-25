import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import { App } from './App'
import { unlockSound } from './lib/sound'

unlockSound()

createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>)

// Asks the browser not to clear the children's progress when the device runs low on space.
void navigator.storage?.persist?.().catch(() => undefined)

if (import.meta.env.PROD) {
  addEventListener('load', () => {
    try {
      void navigator.serviceWorker?.register('./sw.js').catch(() => undefined)
    } catch {
      // Sandboxed frames forbid service workers; the app still runs online.
    }
  })
}
