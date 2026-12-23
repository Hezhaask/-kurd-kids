import { useEffect, useRef, useState } from 'react'
import { useT } from '../lib/i18n'
import { play } from '../lib/sound'
import { between, choose, range, shuffle } from '../lib/util'
import { SIGN, makeSum, sumOptions, type Op } from '../engine/math'
import { Avatar } from '../art/animals'
import { useAlive } from './match'
import { starsFor, type GameProps } from './types'

interface Bubble { text: string; good: boolean; x: number; d: number }
function bubbles(age: number, n: (v: number) => string): { ask: string; list: Bubble[] } {
  const target = between(...([[1, 9], [11, 60], [8, 24]][age] as [number, number]))
  const good = age === 2 ? 4 : 3, bad = age === 0 ? 4 : 5
  const expr = (v: number) => { const k = between(1, Math.max(1, v - 1)); return Math.random() < 0.5 ? `${n(v - k)} + ${n(k)}` : `${n(v + k)} − ${n(k)}` }
  const wrong = new Set<number>()
  // Reversed digits (12 and 21) are the classic mix-up, so they come first.
  if (age === 1) { const r = +String(target).split('').reverse().join(''); if (r !== target) wrong.add(r) }
  while (wrong.size < bad) { const v = Math.max(0, target + between(-9, 9)); if (v !== target) wrong.add(v) }
  const list = shuffle([...range(good).map(() => ({ v: target, good: true })), ...[...wrong].map((v) => ({ v, good: false }))])
  return { ask: n(target), list: list.map((b) => ({ text: age === 2 ? expr(b.v) : n(b.v), good: b.good, x: between(-8, 8), d: Math.random() * 2 })) }
}

export function Numbers({ age, finish }: GameProps) {
  const { t, n } = useT()
  const alive = useAlive()
  const total = [5, 6, 6][age]
  const [rounds] = useState(() => range(total).map(() => bubbles(age, n)))
  const [i, setI] = useState(0)
  const [gone, setGone] = useState<number[]>([])
  const [bad, setBad] = useState(-1)
  const miss = useRef(0)
  const { ask, list } = rounds[i]
  const pop = (k: number) => {
    if (gone.includes(k)) return
    if (!list[k].good) { play('bad'); miss.current++; setBad(k); setTimeout(() => alive.current && setBad(-1), 400); return }
    play('star')
    const g = [...gone, k]
    setGone(g)
    if (g.length === list.filter((b) => b.good).length) setTimeout(() => { if (!alive.current) return; if (i + 1 === total) finish(starsFor(miss.current, 2, 6)); else { setI(i + 1); setGone([]) } }, 800)
  }
  return (
    <div className="mx-auto max-w-xl text-center">
      <p className="mb-4 font-kufi text-xl font-bold">{t(age === 2 ? ['ئەوانە بتەقێنە کە یەکسانن بە', 'فرقع ما يساوي', 'Pop everything equal to'] : ['ئەم ژمارەیە بتەقێنە', 'فرقع هذا الرقم', 'Pop this number'])} <span className="mx-2 inline-grid h-16 min-w-16 place-items-center rounded-2xl bg-sun px-2 text-4xl">{ask}</span></p>
      <div key={i} className="grid grid-cols-3 place-items-center gap-x-2 gap-y-4 rounded-3xl bg-sky-200 px-3 py-7">
        {list.map((b, k) => (
          <button key={k} data-good={b.good || undefined} onClick={() => pop(k)} disabled={gone.includes(k)} dir="ltr" className={`aspect-square w-[88%] max-w-28 rounded-full bg-white/85 font-kufi font-extrabold ring-4 ring-inset ${age === 2 ? 'text-lg sm:text-xl' : 'text-3xl'} ${bad === k ? 'ring-red-500' : 'ring-sky-400'}`}
            style={{ marginInlineStart: b.x, animation: gone.includes(k) ? undefined : `float 1.8s ${b.d}s ease-in-out infinite alternate`, transform: gone.includes(k) ? 'scale(1.5)' : undefined, opacity: gone.includes(k) ? 0 : 1, transition: 'opacity .2s, transform .2s' }}>{b.text}</button>
        ))}
      </div>
      <p className="mt-4 font-kufi font-bold text-soft">{n(i + 1)} / {n(total)}</p>
    </div>
  )
}

/** One minute; each right answer takes the goat one step up the mountain. */
export function Challenge({ age, finish }: GameProps) {
  const { t, n } = useT()
  const secs = 60
  const goal = [8, 12, 12][age]
  const make = () => { const s = makeSum(choose<Op>(age === 0 ? ['add'] : age === 1 ? ['add', 'sub'] : ['add', 'sub', 'mul', 'div']), age); return { s, opts: sumOptions(s, age) } }
  const [q, setQ] = useState(make)
  const [step, setStep] = useState(0)
  const [left, setLeft] = useState(secs)
  const [bad, setBad] = useState(-1)
  const [lock, setLock] = useState(false)
  const score = useRef(0)
  const over = useRef(false)
  const end = () => { if (over.current) return; over.current = true; finish(score.current >= goal ? 3 : score.current >= goal / 2 ? 2 : 1) }
  useEffect(() => {
    const t0 = Date.now()
    const h = setInterval(() => { const l = Math.max(0, secs - Math.floor((Date.now() - t0) / 1000)); setLeft(l); if (!l) { clearInterval(h); end() } }, 250)
    return () => clearInterval(h)
  }, []) // eslint-disable-line
  const answer = (v: number) => {
    if (over.current || lock) return
    if (v === q.s.answer) {
      play('good'); score.current++; setStep(score.current); setBad(-1)
      if (score.current >= goal) { setLock(true); setTimeout(end, 700) } else setQ(make())
    } else { play('bad'); setBad(v); setLock(true); setTimeout(() => { setLock(false); setBad(-1) }, 700) }
  }
  const x = (step / goal) * 84, y = (step / goal) * 62
  return (
    <div className="mx-auto max-w-xl">
      <div className="relative h-44 overflow-hidden rounded-3xl bg-sky-200" dir="ltr">
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 size-full" aria-hidden="true"><path d={`M0 100V92${range(goal).map((i) => `H${((i + 1) / goal) * 84 - 2}V${92 - ((i + 1) / goal) * 62}`).join('')}H100V100Z`} fill="#4fae74" /></svg>
        <span className="absolute transition-all duration-300" style={{ left: `${x}%`, bottom: `${6 + y}%` }}><Avatar bare id="goat" size={48} /></span>
        <b className="absolute left-3 top-3 rounded-xl bg-white px-3 py-1 font-kufi text-lg">{n(left)}</b>
        <b className="absolute left-24 top-3 rounded-xl bg-sun px-3 py-1 font-kufi text-lg">{n(step)} / {n(goal)}</b>
      </div>
      <p dir="ltr" className="my-6 text-center font-kufi text-5xl font-extrabold">{n(q.s.a)} {SIGN[q.s.op]} {n(q.s.b)}</p>
      <div className="grid grid-cols-2 gap-3">{q.opts.map((v) => <button key={v} data-ok={v === q.s.answer || undefined} onClick={() => answer(v)} className={`option text-3xl ${bad === v ? 'wrong' : ''}`}>{n(v)}</button>)}</div>
      <p className="mt-4 text-center text-soft">{t(['بزنەکە بگەیەنە لووتکە!', 'أوصل الماعز إلى القمة!', 'Get the goat to the top!'])}</p>
    </div>
  )
}
