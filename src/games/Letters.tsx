import { useEffect, useRef, useState, type PointerEvent } from 'react'
import { UI, useT } from '../lib/i18n'
import { play } from '../lib/sound'
import { sample } from '../lib/util'
import { ALPHABET } from '../data/words'
import type { GameProps } from './types'

const S = 320
const FONT = "800 190px 'Noto Kufi Arabic Variable', 'Noto Sans Arabic Variable', sans-serif"

function glyph(c: CanvasRenderingContext2D, l: string, color: string) {
  c.font = FONT; c.textAlign = 'center'; c.fillStyle = color
  const m = c.measureText(l)
  // Centre the ink, not the line box: Kurdish letters hang at very different heights.
  c.fillText(l, S / 2, S / 2 + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2)
}

function Trace({ letter, onDone }: { letter: { l: string; w: string; e: string }; onDone: (score: number) => void }) {
  const { t } = useT()
  const ref = useRef<HTMLCanvasElement>(null)
  const ink = useRef<HTMLCanvasElement | null>(null)
  const want = useRef<Uint8Array | null>(null)
  const last = useRef<{ x: number; y: number } | null>(null)
  const [cover, setCover] = useState(0)
  const [neat, setNeat] = useState(1)

  const paint = () => {
    const c = ref.current!.getContext('2d')!
    c.clearRect(0, 0, S, S)
    glyph(c, letter.l, '#cfe8d6')
    c.drawImage(ink.current!, 0, 0)
  }
  useEffect(() => {
    let live = true
    ink.current = Object.assign(document.createElement('canvas'), { width: S, height: S })
    void document.fonts.load(FONT, letter.l).catch(() => []).then(() => {
      if (!live) return
      const c = Object.assign(document.createElement('canvas'), { width: S, height: S }).getContext('2d')!
      glyph(c, letter.l, '#000')
      const d = c.getImageData(0, 0, S, S).data
      want.current = Uint8Array.from({ length: S * S }, (_, i) => (d[i * 4 + 3] > 128 ? 1 : 0))
      paint()
    })
    return () => { live = false }
  }, [letter]) // eslint-disable-line

  const at = (e: PointerEvent) => { const r = ref.current!.getBoundingClientRect(); return { x: ((e.clientX - r.left) / r.width) * S, y: ((e.clientY - r.top) / r.height) * S } }
  const line = (e: PointerEvent) => {
    if (!last.current) return
    const p = at(e)
    const c = ink.current!.getContext('2d')!
    c.strokeStyle = '#15803d'; c.lineWidth = 34; c.lineCap = 'round'
    c.beginPath(); c.moveTo(last.current.x, last.current.y); c.lineTo(p.x + 0.1, p.y); c.stroke()
    last.current = p; paint()
  }
  const measure = () => {
    last.current = null
    const d = ink.current!.getContext('2d')!.getImageData(0, 0, S, S).data
    let need = 0, hit = 0, drawn = 0
    want.current?.forEach((w, i) => { const on = d[i * 4 + 3] > 128; need += w; if (on) { drawn++; hit += w } })
    setCover(need ? hit / need : 0); setNeat(drawn ? hit / drawn : 1)
  }
  const ok = cover > 0.72
  return (
    <div className="mx-auto max-w-sm text-center">
      <p className="font-kufi text-xl font-bold"><span className="text-4xl">{letter.e}</span> {letter.w}</p>
      <canvas ref={ref} data-trace width={S} height={S} className="panel mx-auto mt-3 block w-full touch-none" aria-label={letter.l}
        onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); last.current = at(e); line(e) }} onPointerMove={line} onPointerUp={measure} onPointerCancel={measure} />
      <div className="my-4 h-4 overflow-hidden rounded-full bg-line"><div className="h-full rounded-full bg-leaf transition-all" style={{ width: `${Math.min(100, (cover / 0.72) * 100)}%` }} /></div>
      <div className="grid grid-cols-2 gap-3">
        <button className="btn btn-plain" onClick={() => { ink.current!.getContext('2d')!.clearRect(0, 0, S, S); setCover(0); paint() }}>{t(['سڕینەوە', 'مسح', 'Erase'])}</button>
        <button className="btn" disabled={!ok} onClick={() => { play('good'); onDone(neat) }}>{t(UI.next)}</button>
      </div>
    </div>
  )
}

export default function Letters({ age, finish }: GameProps) {
  const { t } = useT()
  const [open, setOpen] = useState(ALPHABET[0])
  const [seen, setSeen] = useState<string[]>([ALPHABET[0].l])
  const [trace, setTrace] = useState<typeof ALPHABET | null>(null)
  const [i, setI] = useState(0)
  const sum = useRef(0)
  if (trace) return <Trace key={i} letter={trace[i]} onDone={(neat) => {
    sum.current += neat
    if (i + 1 < trace.length) return setI(i + 1)
    const avg = sum.current / trace.length
    finish(avg > [0.35, 0.45, 0.5][age] ? 3 : 2)
  }} />
  return (
    <div className="mx-auto max-w-2xl">
      <div className="panel sticky top-20 z-10 mx-auto flex max-w-md items-center justify-around gap-3 p-3" aria-live="polite">
        <b key={open.l} className="font-kufi text-7xl leading-normal text-[#15803d]" style={{ animation: 'pop .3s' }}>{open.l}</b>
        <span className="text-center"><span className="block text-5xl leading-tight">{open.e}</span><b className="font-kufi text-xl">{open.w}</b></span>
      </div>
      <div className="mt-5 grid grid-cols-6 gap-2 sm:grid-cols-9" dir="rtl">{ALPHABET.map((a) => <button key={a.l} data-letter onClick={() => { play('tap'); setOpen(a); setSeen(seen.includes(a.l) ? seen : [...seen, a.l]) }} className={`h-14 rounded-xl font-kufi text-2xl font-bold ${open.l === a.l ? 'bg-ink text-white' : seen.includes(a.l) ? 'bg-green-200' : 'bg-white ring-2 ring-line ring-inset'}`}>{a.l}</button>)}</div>
      <button className="btn mt-6 w-full" data-go onClick={() => { play('tap'); setTrace(sample(ALPHABET.filter((a) => (seen.length >= 4 ? seen.includes(a.l) : true)), [2, 3, 4][age])) }}>{t(['با بنووسین', 'هيا نكتب', 'Let’s write'])}</button>
    </div>
  )
}
