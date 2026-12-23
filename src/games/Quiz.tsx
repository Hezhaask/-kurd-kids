import { useRef, useState, type ReactNode } from 'react'
import { useT, UI } from '../lib/i18n'
import { play } from '../lib/sound'
import { starsFor, type GameProps } from './types'

export interface Round {
  prompt: ReactNode
  options: ReactNode[]
  answer: number
  why?: string
  /** Extra classes for option buttons, e.g. large pictures */
  big?: boolean
}
export type MakeRounds = (age: GameProps['age'], h: ReturnType<typeof useT>) => Round[]

/** One question after another. A wrong answer greys out and the child tries again. */
export function Quiz({ age, finish, make }: GameProps & { make: MakeRounds }) {
  const h = useT()
  const [rounds] = useState(() => make(age, h))
  const [i, setI] = useState(0)
  const [wrong, setWrong] = useState<number[]>([])
  const [done, setDone] = useState(false)
  const missed = useRef(0)
  const r = rounds[i]

  const next = () => {
    if (i + 1 === rounds.length) return finish(starsFor(missed.current, Math.floor(rounds.length * 0.12), Math.floor(rounds.length * 0.4)))
    setI(i + 1); setWrong([]); setDone(false)
  }
  const choose = (k: number) => {
    if (done || wrong.includes(k)) return
    if (k === r.answer) {
      play('good'); setDone(true)
      if (!r.why) setTimeout(next, 850)
    } else {
      play('bad')
      if (!wrong.length) missed.current++
      setWrong([...wrong, k])
    }
  }
  return (
    <div className="mx-auto max-w-2xl">
      <div className="mb-4 flex gap-1.5" role="progressbar" aria-valuemin={0} aria-valuemax={rounds.length} aria-valuenow={i} aria-label={h.t(UI.progress)}>
        {rounds.map((_, k) => <span key={k} className={`h-3 flex-1 rounded-full ${k < i || (k === i && done) ? 'bg-leaf' : k === i ? 'bg-sun' : 'bg-line'}`} />)}
      </div>
      <div key={i} style={{ animation: 'pop .3s' }} className="panel grid min-h-40 place-items-center content-center gap-3 p-5 text-center" data-round={i}>{r.prompt}</div>
      <div className={`mt-5 grid gap-3 ${r.options.length === 3 ? 'grid-cols-3' : 'grid-cols-2'} ${r.options.length === 3 && !r.big ? 'max-[430px]:grid-cols-1' : ''}`}>
        {r.options.map((o, k) => (
          <button key={`${i}-${k}`} data-ok={k === r.answer || undefined} disabled={wrong.includes(k)} onClick={() => choose(k)}
            className={`option ${r.big ? 'min-h-28 text-5xl' : ''} ${done && k === r.answer ? 'right' : ''} ${wrong.includes(k) ? 'wrong' : ''}`}>{o}</button>
        ))}
      </div>
      <div aria-live="polite" className="mt-5 min-h-24 text-center">
        {done && r.why && <><p className="mb-3 text-lg font-semibold">{r.why}</p><button className="btn" onClick={next}>{h.t(UI.next)}</button></>}
      </div>
    </div>
  )
}
