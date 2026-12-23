import { useState } from 'react'
import { useT } from '../lib/i18n'
import { play } from '../lib/sound'
import { letters, range, sample, shuffle } from '../lib/util'
import { MEANINGS, WORDS } from '../data/words'
import { useAlive } from './match'
import { starsFor, type GameProps } from './types'

/** Match each word with what it means. */
export function Meanings({ age, finish }: GameProps) {
  const { lang } = useT()
  const alive = useAlive()
  const size = [3, 4, 5][age]
  const [rounds] = useState(() => { const all = sample(MEANINGS.filter((m) => m.lv <= Math.max(1, age)), size * 2); return [all.slice(0, size), all.slice(size)].map((r) => ({ words: r, defs: shuffle(r) })) })
  const [r, setR] = useState(0)
  const [sel, setSel] = useState<string | null>(null)
  const [done, setDone] = useState<string[]>([])
  const [bad, setBad] = useState<string | null>(null)
  const [miss, setMiss] = useState(0)
  const { words, defs } = rounds[r]
  const match = (w: string) => {
    if (!sel || done.includes(w)) return
    if (w !== sel) { play('bad'); setMiss(miss + 1); setBad(w); setTimeout(() => alive.current && setBad(null), 500); return }
    play('good')
    const d = [...done, w]
    setDone(d); setSel(null)
    if (d.length === words.length) setTimeout(() => {
      if (!alive.current) return
      if (r === 1) finish(starsFor(miss, 1, 5))
      else { setR(1); setDone([]) }
    }, 900)
  }
  return (
    <div className="mx-auto grid max-w-2xl grid-cols-[2fr_3fr] gap-3">
      <div className="grid gap-3">{words.map((m) => <button key={m.w} data-w={m.w} disabled={done.includes(m.w)} onClick={() => { play('tap'); setSel(m.w) }} aria-pressed={sel === m.w} className={`option ${done.includes(m.w) ? 'right' : ''}`} style={sel === m.w ? { background: '#facc15' } : undefined}><span>{m.w}{lang !== 'ckb' && <small className="block font-sans font-normal text-soft">{lang === 'ar' ? m.ar : m.en}</small>}</span></button>)}</div>
      <div className="grid gap-3">{defs.map((m) => <button key={m.w} data-m={m.w} disabled={done.includes(m.w)} onClick={() => match(m.w)} lang="ckb" dir="rtl" className={`option !text-[0.95rem] ${done.includes(m.w) ? 'right' : ''} ${bad === m.w ? 'wrong' : ''}`}>{m.m}</button>)}</div>
    </div>
  )
}

/** Tap the letters in order. */
export function Arrange({ age, finish }: GameProps) {
  const { t, lang } = useT()
  const alive = useAlive()
  const [words] = useState(() => sample(WORDS.filter((w) => { const l = letters(w.w).length; return l >= [2, 3, 5][age] && l <= [3, 5, 9][age] }), [4, 5, 6][age]).map((w) => { const l = letters(w.w); let m = shuffle(l); while (m.join() === l.join() && new Set(l).size > 1) m = shuffle(l); return { ...w, l, m } }))
  const [i, setI] = useState(0)
  const [used, setUsed] = useState<number[]>([])
  const [miss, setMiss] = useState(0)
  const [bad, setBad] = useState(-1)
  const w = words[i]
  const press = (k: number) => {
    if (used.includes(k) || used.length === w.l.length) return
    if (w.m[k] !== w.l[used.length]) { play('bad'); setMiss(miss + 1); setBad(k); setTimeout(() => alive.current && setBad(-1), 400); return }
    const u = [...used, k]
    setUsed(u); play(u.length === w.l.length ? 'good' : 'tap')
    if (u.length === w.l.length) setTimeout(() => { if (!alive.current) return; if (i + 1 === words.length) finish(starsFor(miss, 2, 7)); else { setI(i + 1); setUsed([]) } }, 1200)
  }
  const full = used.length === w.l.length
  return (
    <div className="mx-auto max-w-xl text-center">
      <div className="mb-4 flex gap-1.5">{words.map((_, k) => <span key={k} className={`h-3 flex-1 rounded-full ${k < i ? 'bg-leaf' : k === i ? 'bg-sun' : 'bg-line'}`} />)}</div>
      <div className="panel p-5"><span className="text-7xl leading-tight">{w.e}</span>{lang !== 'ckb' && <p className="text-soft">{t(['', w.ar, w.en])}</p>}
        <div className="mt-4 flex flex-wrap justify-center gap-2" dir="rtl">{range(w.l.length).map((k) => <span key={k} className={`grid h-14 min-w-12 place-items-center rounded-xl px-2 font-kufi text-2xl font-extrabold ${k < used.length ? 'bg-green-200' : 'bg-line/60'}`}>{k < used.length ? w.l[k] : ''}</span>)}</div>
        <p className="mt-3 min-h-10 font-kufi text-2xl font-extrabold text-[#15803d]">{full && w.w}</p>
      </div>
      <div className="mt-6 flex flex-wrap justify-center gap-3" dir="rtl">{w.m.map((l, k) => <button key={`${i}${k}`} data-l={l} disabled={used.includes(k)} onClick={() => press(k)} className={`option !min-h-16 min-w-16 !text-3xl ${bad === k ? 'wrong' : ''} ${used.includes(k) ? '!opacity-20' : ''}`}>{l}</button>)}</div>
    </div>
  )
}
