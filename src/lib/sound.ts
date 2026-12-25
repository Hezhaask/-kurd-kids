import { getState, type SoundWay } from './store'

const FILES = import.meta.glob<string>('../sfx/*.mp3', { eager: true, query: '?url&no-inline', import: 'default' })
const file = (name: string) => FILES[`../sfx/${name}.mp3`]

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
    try {
      if (soundWay() !== 'web') primeElements(); else wake()
      if (isIPad()) keepAwake()
    } catch { /* no audio on this device */ }
  }
  for (const e of ['touchend', 'pointerup', 'click', 'keydown']) addEventListener(e, onTouch, { capture: true, passive: true })
  // Every button and link makes a sound. Those without one of their own get the soft tap; recitation is left alone.
  let before = 0
  addEventListener('click', () => { before = played }, { capture: true })
  addEventListener('click', (e) => {
    const el = e.target instanceof Element ? e.target.closest('a, button') : null
    if (el && played === before && !el.matches('[data-ayah], [data-listen]')) play('tap')
  })
  document.addEventListener('visibilitychange', () => {
    // Start fresh after the app was in the background; an old context can stay silent for good.
    if (document.visibilityState !== 'hidden') return
    if (ctx) { void ctx.close().catch(() => {}); ctx = null }
    quiet?.pause()
  })
}

/** One note: pitch, start, length, wave, volume and, if it slides, the last pitch. */
export type Note = [freq: number, at: number, len: number, type?: OscillatorType, vol?: number, to?: number]

function tone([freq, at, len, type = 'triangle', vol = 0.16, to]: Note) {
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

export const EFFECTS = {
  tap: [[520, 0, 0.07, 'sine', 0.1]],
  move: [[210, 0, 0.09, 'triangle', 0.25, 140]],
  capture: [[300, 0, 0.1, 'square', 0.06, 120], [150, 0.05, 0.12, 'triangle', 0.25]],
  good: [[587, 0, 0.12], [880, 0.1, 0.2]],
  bad: [[230, 0, 0.22, 'sine', 0.14, 160]],
  star: [[1175, 0, 0.3, 'sine', 0.14]],
  coin: [[988, 0, 0.08, 'square', 0.04], [1319, 0.08, 0.25, 'square', 0.04]],
  // A partridge-like "qasp qasp" call for the mascot.
  mascot: [0, 0.13, 0.3, 0.4].map((t): Note => [720, t, 0.09, 'square', 0.035, 430]),
  win: [587, 698, 784, 880, 1175].map((f, i): Note => [f, i * 0.12, 0.28]),
} satisfies Record<string, Note[]>

/**
 * On some iPads Web Audio stays silent although the Quran recitation, a plain audio file, is heard. Such an iPad may be
 * in silent mode, or may swallow very short sounds while its speaker wakes up. So iPads play the effects from real
 * files, louder, while a file that nobody hears keeps the speaker awake. The page #/sound lets a grown-up try each way
 * on the device itself and keep the one that is heard.
 */
export function isIPad(nav: Pick<Navigator, 'userAgent' | 'maxTouchPoints'> = navigator) {
  // iPadOS introduces itself as a Mac, but no Mac has a touch screen.
  return /iPad/.test(nav.userAgent) || (/Macintosh/.test(nav.userAgent) && nav.maxTouchPoints > 1)
}

export const soundWay = (): SoundWay => getState().soundWay ?? (isIPad() ? 'file' : 'web')

let quiet: HTMLAudioElement | null = null
function keepAwake() {
  if (!quiet) { quiet = new Audio(file('quiet')); quiet.loop = true }
  if (quiet.paused) quiet.play().catch(() => {})
}

const RATE = 44100

/** Draws notes with the same waves and fades as tone(), as a mono 16-bit WAV file. */
export function toWav(notes: Note[]): ArrayBuffer {
  const length = Math.ceil((Math.max(...notes.map(([, at, len]) => at + len)) + 0.03) * RATE)
  const mix = new Float32Array(length)
  for (const [freq, at, len, type = 'triangle', vol = 0.16, to = freq] of notes) {
    const first = Math.round(at * RATE)
    let phase = 0
    for (let i = 0; i < len * RATE && first + i < length; i++) {
      const t = i / RATE
      const fade = t < 0.015 ? 0.0001 * (vol / 0.0001) ** (t / 0.015) : vol * (0.0001 / vol) ** ((t - 0.015) / (len - 0.015))
      const sine = Math.sin(2 * Math.PI * phase)
      mix[first + i] += fade * (type === 'square' ? Math.sign(sine) : type === 'triangle' ? (2 / Math.PI) * Math.asin(sine) : sine)
      phase += (freq * (to / freq) ** (t / len)) / RATE
    }
  }
  const file = new DataView(new ArrayBuffer(44 + length * 2))
  const text = (at: number, s: string) => [...s].forEach((c, i) => file.setUint8(at + i, c.charCodeAt(0)))
  text(0, 'RIFF'); file.setUint32(4, 36 + length * 2, true); text(8, 'WAVEfmt ')
  file.setUint32(16, 16, true); file.setUint16(20, 1, true); file.setUint16(22, 1, true)
  file.setUint32(24, RATE, true); file.setUint32(28, RATE * 2, true); file.setUint16(32, 2, true); file.setUint16(34, 16, true)
  text(36, 'data'); file.setUint32(40, length * 2, true)
  mix.forEach((v, i) => file.setInt16(44 + i * 2, Math.max(-1, Math.min(1, v)) * 32767, true))
  return file.buffer as ArrayBuffer
}

const urls = new Map<string, string>()
function wavUrl(name: string, notes: Note[]) {
  let url = urls.get(name)
  if (!url) urls.set(name, (url = URL.createObjectURL(new Blob([toWav(notes)], { type: 'audio/wav' }))))
  return url
}

/** The last refusal of the browser, shown on the sound page. */
export let report = ''

/** A few elements in turn, so a new effect does not cut off the last one. */
const pool: { el: HTMLAudioElement; ready: boolean }[] = []
let turn = 0

function add() { const slot = { el: new Audio(), ready: false }; pool.push(slot); return slot }

function start(slot: (typeof pool)[number], url: string) {
  slot.el.src = url
  slot.el.play().then(() => { slot.ready = true; report = '' }, (e: Error) => { if (e.name !== 'AbortError') report = e.name })
}

/** An element that once played during a touch may later play by itself, for example when the computer moves. */
function primeElements() {
  while (pool.length < 3) add()
  for (const slot of pool) if (!slot.ready && slot.el.paused) start(slot, file('quiet'))
}

let played = 0
function playBy(way: SoundWay, name: keyof typeof EFFECTS) {
  played++
  if (isIPad()) keepAwake()
  if (way === 'web') {
    wake()
    for (const note of EFFECTS[name] as Note[]) tone(note)
  } else start(pool[turn++ % pool.length] ?? add(), way === 'file' ? file(name) : wavUrl(name, EFFECTS[name]))
}

export function play(name: keyof typeof EFFECTS) {
  if (!getState().sound) return
  try {
    if (soundWay() !== 'web') primeElements()
    playBy(soundWay(), name)
  } catch {
    // Audio is a bonus; a browser that blocks it must not break the game.
  }
}

/** For the sound page: plays one way, whatever the settings say. */
export function tryWay(way: SoundWay) {
  report = ''
  try { playBy(way, 'win') } catch (e) { report = (e as Error).name }
}
