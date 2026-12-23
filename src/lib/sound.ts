import { getState } from './store'

let ctx: AudioContext | null = null

/**
 * iPhone and iPad need three things that other browsers do not:
 * - Web Audio obeys silent mode unless the page asks for a playback session. iPads have no switch on the side,
 *   so silent mode is easily left on in Control Center without anyone noticing.
 * - Only a finished touch (not its start) may switch sound on, so every touch end unlocks it.
 * - After a call, Siri or a locked screen the context is "interrupted", or says it runs while staying silent.
 */
function wake() {
  const session = (navigator as Navigator & { audioSession?: { type: string } }).audioSession
  if (session && session.type !== 'playback') session.type = 'playback'
  if (!ctx || ctx.state === 'closed') ctx = new AudioContext()
  if (ctx.state !== 'running') void ctx.resume().catch(() => {})
}

export function unlockSound() {
  const onTouch = () => {
    if (!getState().sound) return
    try { wake() } catch { /* no audio on this device */ }
  }
  for (const e of ['touchend', 'pointerup', 'click', 'keydown']) addEventListener(e, onTouch, { capture: true, passive: true })
  document.addEventListener('visibilitychange', () => {
    // Start fresh after the app was in the background; an old context can stay silent for good.
    if (document.visibilityState === 'hidden' && ctx) { void ctx.close().catch(() => {}); ctx = null }
  })
}

function tone(freq: number, at: number, len: number, type: OscillatorType = 'triangle', vol = 0.16, to?: number) {
  if (!ctx) return
  const o = ctx.createOscillator()
  const g = ctx.createGain()
  const t = ctx.currentTime + at
  o.type = type
  o.frequency.setValueAtTime(freq, t)
  if (to) o.frequency.exponentialRampToValueAtTime(to, t + len)
  g.gain.setValueAtTime(0.0001, t)
  g.gain.exponentialRampToValueAtTime(vol, t + 0.015)
  g.gain.exponentialRampToValueAtTime(0.0001, t + len)
  o.connect(g).connect(ctx.destination)
  o.start(t)
  o.stop(t + len + 0.02)
}

const EFFECTS = {
  tap: () => tone(520, 0, 0.07, 'sine', 0.1),
  move: () => tone(210, 0, 0.09, 'triangle', 0.25, 140),
  capture: () => (tone(300, 0, 0.1, 'square', 0.06, 120), tone(150, 0.05, 0.12, 'triangle', 0.25)),
  good: () => (tone(587, 0, 0.12), tone(880, 0.1, 0.2)),
  bad: () => tone(230, 0, 0.22, 'sine', 0.14, 160),
  star: () => tone(1175, 0, 0.3, 'sine', 0.14),
  coin: () => (tone(988, 0, 0.08, 'square', 0.04), tone(1319, 0.08, 0.25, 'square', 0.04)),
  // A partridge-like "qasp qasp" call for the mascot.
  mascot: () => [0, 0.13, 0.3, 0.4].forEach((t) => tone(720, t, 0.09, 'square', 0.035, 430)),
  win: () => [587, 698, 784, 880, 1175].forEach((f, i) => tone(f, i * 0.12, 0.28)),
}

export function play(name: keyof typeof EFFECTS) {
  if (!getState().sound) return
  try {
    wake()
    EFFECTS[name]()
  } catch {
    // Audio is a bonus; a browser that blocks it must not break the game.
  }
}
