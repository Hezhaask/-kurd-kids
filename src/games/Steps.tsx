import { useState } from 'react'
import { useT, UI } from '../lib/i18n'
import { play } from '../lib/sound'
import { range, sample, shuffle } from '../lib/util'
import { pic } from '../art/pic'
import { RAKAHS, SALAH, WUDU, type Step } from '../data/faith'
import { withAnswer } from '../engine/math'
import { Quiz, type Round } from './Quiz'
import type { GameProps } from './types'

const BADGE = ['#4b9cc4', '#ef7b72', '#58b39a', '#efb23f']
/** One step on its own. The badge sits exactly on the number printed in the picture; mark replaces it in the quiz. */
const Panel = ({ set, i, mark }: { set: string; i: number; mark: string }) => (
  <span className="relative block aspect-[480/458] w-full">
    <img src={pic(`step-${set}-${i + 1}`)} alt="" draggable={false} className="size-full rounded-[12%] object-cover ring-4 ring-white" />
    <span className="absolute grid place-items-center rounded-full font-kufi font-extrabold text-white [container-type:inline-size]" style={{ left: '-6%', top: '-6%', width: '27%', height: '28%', background: BADGE[i % 4] }}><span style={{ fontSize: '62cqw', lineHeight: 1 }}>{mark}</span></span>
  </span>
)

function Guide({ set, steps, age, finish }: GameProps & { set: string; steps: Step[] }) {
  const { t, n } = useT()
  const [i, setI] = useState(0)
  const [quiz, setQuiz] = useState(false)
  if (quiz) return <Quiz age={age} finish={finish} make={() => sample(range(steps.length - 1), [4, 6, 8][age]).map((k): Round => {
    // The two prostrations look the same, so they are never offered against each other.
    const twin = (a: number, b: number) => set === 'salah' && [5, 7].includes(a) && [5, 7].includes(b)
    const pool = shuffle(range(steps.length).filter((x) => x !== k && x !== k + 1 && !twin(x, k + 1)))
    const { options, answer } = withAnswer(k + 1, pool.slice(0, age ? 2 : 1))
    return {
      prompt: <><span className="block w-44"><Panel set={set} i={k} mark={n(k + 1)} /></span><b className="font-kufi text-lg">{t(steps[k].title)}</b><p className="font-kufi text-xl font-bold">{t(['دوای ئەمە چی دەکەین؟', 'ماذا نفعل بعد ذلك؟', 'What do we do next?'])}</p></>,
      options: options.map((x) => <span className="block w-full max-w-40 px-1 pt-1"><Panel set={set} i={x} mark="؟" /></span>), answer, big: true, why: `${n(k + 2)}. ${t(steps[k + 1].title)}`,
    }
  })} />
  const s = steps[i]
  const last = i === steps.length - 1
  const move = (d: number) => { play('tap'); setI(i + d); scrollTo(0, 0) }
  return (
    <div className="mx-auto max-w-md text-center" data-step={i}>
      <div className="mb-6 flex gap-1.5" role="progressbar" aria-valuemin={1} aria-valuemax={steps.length} aria-valuenow={i + 1} aria-label={t(UI.progress)}>{steps.map((_, k) => <span key={k} className={`h-3 flex-1 rounded-full ${k < i ? 'bg-leaf' : k === i ? 'bg-sun' : 'bg-line'}`} />)}</div>
      <div key={i} style={{ animation: 'pop .3s' }}>
        <span className="mx-auto block w-[min(78%,20rem,44dvh)]"><Panel set={set} i={i} mark={n(i + 1)} /></span>
        <h2 className="mt-4 text-2xl">{t(s.title)}</h2>
        {s.line && <p className="mt-1 text-lg leading-loose">{t(s.line)}</p>}
        {s.say && <p lang="ar" dir="rtl" className="arabic mt-2 rounded-2xl bg-white px-4 pt-1 pb-5 text-2xl ring-2 ring-line ring-inset">{s.say}</p>}
        {s.times && <p className="mt-3 inline-block rounded-xl bg-teal-200 px-4 py-1 font-kufi font-bold">{n(s.times)} {t(s.times === 1 ? ['جار', 'مرة', 'time'] : ['جار', 'مرات', 'times'])}</p>}
        {last && set === 'salah' && <div className="mt-5"><h3>{t(['ژمارەی ڕکاتی نوێژە فەرزەکان', 'عدد ركعات الصلوات المفروضة', 'Rak‘ahs of the five daily prayers'])}</h3><ul className="mt-2 grid grid-cols-5 gap-1.5">{RAKAHS.map((r) => <li key={r.name[2]} className="rounded-xl bg-white px-0.5 py-2 text-xs ring-2 ring-line ring-inset"><b className="block font-kufi text-2xl leading-snug">{n(r.n)}</b>{t(r.name)}</li>)}</ul></div>}
      </div>
      <div className="mt-6 grid grid-cols-[1fr_2fr] gap-3">
        <button className="btn btn-plain" disabled={!i} onClick={() => move(-1)}>{t(UI.back)}</button>
        {last ? <button className="btn btn-sun" data-quiz onClick={() => { play('tap'); setQuiz(true); scrollTo(0, 0) }}>{t(['ئێستا خۆت تاقی بکەرەوە', 'اختبر نفسك الآن', 'Now test yourself'])}</button> : <button className="btn" data-forward onClick={() => move(1)}>{t(UI.next)}</button>}
      </div>
    </div>
  )
}
export const Wudu = (p: GameProps) => <Guide {...p} set="wudu" steps={WUDU} />
export const Salah = (p: GameProps) => <Guide {...p} set="salah" steps={SALAH} />
