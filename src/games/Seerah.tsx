import { useState } from 'react'
import { useT, UI } from '../lib/i18n'
import { play } from '../lib/sound'
import { shuffle } from '../lib/util'
import { SEERAH, SEERAH_QUIZ } from '../data/faith'
import { SeerahScene } from '../art/seerah'
import { withAnswer } from '../engine/math'
import { Quiz } from './Quiz'
import type { GameProps } from './types'

export default function Seerah({ age, finish }: GameProps) {
  const { t, n, lang } = useT()
  const [i, setI] = useState(0)
  const [quiz, setQuiz] = useState(false)
  if (quiz) return <Quiz age={age} finish={finish} make={() => shuffle(SEERAH_QUIZ.filter((q) => q.lv <= age)).slice(0, [4, 6, 8][age]).map((q) => {
    const { options, answer } = withAnswer(q.o[0], q.o.slice(1))
    return { prompt: <p className="font-kufi text-xl font-bold leading-loose">{t(q.q)}</p>, options: options.map((o) => t(o)), answer }
  })} />
  const s = SEERAH[i]
  const last = i === SEERAH.length - 1
  const move = (d: number) => { play('tap'); setI(i + d); scrollTo(0, 0) }
  return (
    <div className="mx-auto max-w-lg text-center" data-story={i}>
      <div className="mb-4 flex gap-1" role="progressbar" aria-valuemin={1} aria-valuemax={SEERAH.length} aria-valuenow={i + 1} aria-label={t(UI.progress)}>{SEERAH.map((_, k) => <span key={k} className={`h-3 flex-1 rounded-full ${k < i ? 'bg-leaf' : k === i ? 'bg-sun' : 'bg-line'}`} />)}</div>
      <div key={i} className="panel overflow-hidden" style={{ animation: 'pop .3s' }}>
        <SeerahScene i={i} className="block w-full" />
        <div className="p-5">
          <h2 className="text-2xl">{t(s.title)}</h2>
          <p className="mt-2 text-lg leading-loose" lang={lang}>{t(s.text)}</p>
          {s.say && <p lang="ar" dir="rtl" className="arabic mt-3 rounded-2xl bg-teal-100 px-4 pt-1 pb-5 text-2xl">{s.say}</p>}
          {s.ref && <p className="mt-3 text-sm text-soft">{t(s.ref)}</p>}
        </div>
      </div>
      <div className="mt-6 grid grid-cols-[1fr_2fr] gap-3">
        <button className="btn btn-plain" disabled={!i} onClick={() => move(-1)}>{t(UI.back)}</button>
        {last ? <button className="btn btn-sun" data-quiz onClick={() => { play('tap'); setQuiz(true); scrollTo(0, 0) }}>{t(['چیت لەبیرە؟', 'ماذا تتذكر؟', 'What do you remember?'])}</button> : <button className="btn" data-forward onClick={() => move(1)}>{t(UI.next)}</button>}
      </div>
      <p className="mt-4 font-kufi text-sm font-bold text-soft">{n(i + 1)} / {n(SEERAH.length)}</p>
    </div>
  )
}
