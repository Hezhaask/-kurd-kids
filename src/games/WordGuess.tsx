import { useState } from 'react'
import { useT } from '../lib/i18n'
import { play } from '../lib/sound'
import { letters, range, sample } from '../lib/util'
import { ALPHABET, WORDS } from '../data/words'
import { Avatar } from '../art/animals'
import { useAlive } from './match'
import { starsFor, type GameProps } from './types'

const HINT = { animal: ['ئاژەڵە', 'حيوان', 'An animal'], food: ['خواردنە', 'طعام', 'Something to eat'], nature: ['لە سروشتدایە', 'من الطبيعة', 'Something in nature'], thing: ['شتێکە', 'شيء', 'A thing'], body: ['بەشێکی لەشە', 'جزء من الجسم', 'Part of the body'] } as const

export default function WordGuess({ age, finish }: GameProps) {
  const { t, n, lang } = useT()
  const alive = useAlive()
  const lives = [7, 6, 5][age]
  const [words] = useState(() => sample(WORDS.filter((w) => { const l = letters(w.w).length; return l >= [2, 3, 5][age] && l <= [4, 6, 9][age] }), 3))
  const [i, setI] = useState(0)
  const [used, setUsed] = useState<string[]>([])
  const [score, setScore] = useState(0)
  const w = words[i]
  const ls = letters(w.w)
  const miss = used.filter((l) => !ls.includes(l)).length
  const won = ls.every((l) => used.includes(l))
  const over = won || miss >= lives

  const press = (l: string) => {
    if (over || used.includes(l)) return
    const now = [...used, l]
    setUsed(now)
    const ok = ls.includes(l)
    play(ok ? 'good' : 'bad')
    const m = now.filter((x) => !ls.includes(x)).length
    const win = ls.every((x) => now.includes(x))
    if (!win && m < lives) return
    const s = score + (win ? m : lives + 3)
    setScore(s)
    setTimeout(() => {
      if (!alive.current) return
      if (i + 1 === words.length) return finish(starsFor(s, 7, 14))
      setI(i + 1); setUsed([])
    }, 1900)
  }
  return (
    <div className="mx-auto max-w-xl text-center">
      <div className="mb-1 flex justify-center gap-1.5" aria-label={`${n(lives - miss)}`}>{range(lives).map((k) => <span key={k} style={k >= lives - miss ? { animation: 'flyoff .9s forwards' } : undefined}><Avatar bare id="kew" size={40} /></span>)}</div>
      <div className="mx-auto h-2 max-w-sm rounded-full bg-[#7b5836]" />
      <div className="my-4 grid min-h-28 place-items-center content-center">
        {age === 0 || over ? <span className="text-6xl leading-tight">{w.e}</span> : <span className="font-kufi text-lg font-bold">{t(HINT[w.g])}{age === 1 && lang !== 'ckb' ? `: ${lang === 'ar' ? w.ar : w.en}` : ''}</span>}
        {over && <b className="mt-1 font-kufi">{won ? t(['ڕاستە!', 'صحيح!', 'Correct!']) : t(['وشەکە ئەمە بوو', 'كانت الكلمة', 'The word was'])}</b>}
      </div>
      <div className="mb-6 flex flex-wrap justify-center gap-2" dir="rtl" data-word={import.meta.env.DEV ? w.w : undefined}>
        {ls.map((l, k) => <span key={k} className={`grid h-14 min-w-12 place-items-center rounded-xl px-2 font-kufi text-2xl font-extrabold ${used.includes(l) ? 'bg-green-200' : over ? 'bg-amber-200' : 'bg-white ring-2 ring-line ring-inset'}`}>{used.includes(l) || over ? l : ''}</span>)}
      </div>
      <div className="grid grid-cols-7 gap-1.5 sm:grid-cols-9" dir="rtl">
        {ALPHABET.map(({ l }) => { const u = used.includes(l); return <button key={l} data-key={l} disabled={u || over} onClick={() => press(l)} className={`h-12 rounded-xl font-kufi text-xl font-bold ${u ? (ls.includes(l) ? 'bg-green-300' : 'bg-line opacity-40') : 'bg-white shadow-[0_3px_0_#d8d0b4] ring-2 ring-[#d8d0b4] ring-inset'}`}>{l}</button> })}
      </div>
    </div>
  )
}
