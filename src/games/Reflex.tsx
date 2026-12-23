import { useEffect, useRef, useState } from 'react'
import { useT } from '../lib/i18n'
import { play } from '../lib/sound'
import { rand, range } from '../lib/util'
import { Avatar } from '../art/animals'
import type { GameProps } from './types'

interface Pop { spot: number; fox: boolean; id: number; hit?: boolean }
const Bush = ({ k }: { k: number }) => <svg viewBox="0 0 100 46" className="absolute inset-x-0 bottom-0 z-10 w-full" aria-hidden="true"><path d="M2 46c-4-16 8-22 16-16 2-14 16-16 22-6 4-14 22-14 24 0 8-10 22-6 20 8 10-2 16 6 12 14Z" fill={k % 2 ? '#15803d' : '#1c9048'} /><path d="M22 40l4 4-4 4-4-4ZM74 38l4 4-4 4-4-4Z" fill={k % 3 ? '#facc15' : '#fda4af'} /></svg>

export default function Reflex({ age, finish }: GameProps) {
  const { t, n } = useT()
  const secs = [30, 35, 40][age]
  const stay = [2100, 1350, 950][age]
  const holes = [6, 9, 9][age]
  const [left, setLeft] = useState(secs)
  const [pops, setPops] = useState<Pop[]>([])
  const [score, setScore] = useState(0)
  const seen = useRef(0)
  const pts = useRef(0)
  const done = useRef(false)

  useEffect(() => {
    const t0 = Date.now()
    let id = 0
    const timers = new Set<ReturnType<typeof setTimeout>>()
    const later = (f: () => void, ms: number) => { const h = setTimeout(() => { timers.delete(h); f() }, ms); timers.add(h) }
    const spawn = () => {
      const fox = Math.random() < [0.12, 0.25, 0.32][age]
      const me = ++id
      setPops((now) => {
        const free = range(holes).filter((s) => !now.some((x) => x.spot === s))
        return free.length < 3 ? now : [...now, { id: me, fox, spot: free[rand(free.length)] }]
      })
      if (!fox) seen.current++
      later(() => setPops((now) => now.filter((x) => x.id !== me)), stay)
      later(spawn, stay * (0.45 + Math.random() * 0.3))
    }
    later(spawn, 500)
    const clock = setInterval(() => {
      const l = Math.max(0, secs - Math.floor((Date.now() - t0) / 1000))
      setLeft(l)
      if (!l && !done.current) {
        done.current = true
        timers.forEach(clearTimeout); clearInterval(clock)
        const rate = pts.current / Math.max(1, seen.current)
        finish(rate >= 0.65 ? 3 : rate >= 0.35 ? 2 : 1)
      }
    }, 250)
    return () => { clearInterval(clock); timers.forEach(clearTimeout) }
  }, []) // eslint-disable-line

  const hit = (x: Pop) => {
    if (x.hit || done.current) return
    pts.current = Math.max(0, pts.current + (x.fox ? -2 : 1))
    setScore(pts.current)
    play(x.fox ? 'bad' : 'mascot')
    setPops((now) => now.map((q) => (q.id === x.id ? { ...q, hit: true } : q)))
    setTimeout(() => setPops((now) => now.filter((q) => q.id !== x.id)), 260)
  }
  return (
    <div className="mx-auto max-w-xl">
      <div className="mb-3 flex items-center justify-between font-kufi text-lg font-bold"><span className="flex items-center gap-2"><Avatar id="kew" size={38} />{n(score)}</span><span>{n(left)} {t(['چرکە', 'ثانية', 'seconds'])}</span></div>
      <div className="grid grid-cols-3 gap-3 rounded-3xl bg-[#a7dcb6] p-4">
        {range(holes).map((s) => {
          const x = pops.find((q) => q.spot === s)
          return (
            <button key={s} aria-label={x ? (x.fox ? t(['ڕێوی', 'ثعلب', 'Fox']) : t(['کەو', 'حجل', 'Partridge'])) : '–'} data-pop={x && !x.hit ? (x.fox ? 'fox' : 'kew') : undefined} onPointerDown={() => x && hit(x)} onKeyDown={(e) => { if (e.key === 'Enter' && x) hit(x) }} className="relative aspect-square touch-none overflow-hidden rounded-2xl">
              {x && <span key={x.id} className="absolute inset-x-0 bottom-[16%] grid justify-items-center" style={x.hit ? { animation: 'flyoff .3s forwards' } : { animation: 'rise .16s ease-out' }}><Avatar bare id={x.fox ? 'fox' : 'kew'} size={74} /></span>}
              <Bush k={s} />
            </button>
          )
        })}
      </div>
    </div>
  )
}
