import { useEffect, useRef, useState } from 'react'
import { useT } from '../lib/i18n'
import { play } from '../lib/sound'
import { choose, rand, range, wait } from '../lib/util'
import { Sock } from '../art/items'
import { Avatar, Qaspa } from '../art/animals'
import { useProfile } from '../lib/store'
import { useAlive } from './match'
import type { GameProps } from './types'

const DYES = [['#c1272d', '#facc15'], ['#1d6fb8', '#ffffff'], ['#15803d', '#fde68a'], ['#7c3aed', '#fbcfe8'], ['#ea580c', '#14352a']]
type Phase = 'watch' | 'guess' | 'hide' | 'cpu' | 'shown'
const Gall = () => <svg viewBox="0 0 40 40" className="size-full"><circle cx="20" cy="21" r="15" fill="#7a4d2c" /><circle cx="14" cy="15" r="4.5" fill="#d9a878" />{[[26, 14], [28, 26], [17, 30]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="2.2" fill="#4a2c16" />)}</svg>
const Hand = () => <svg viewBox="0 0 60 60" className="size-full"><path d="M14 0h30v20l6 14c2 6-4 8-6 4l-4-7v20c0 6-7 6-7 0v3c0 6-8 6-8 0v-3c0 5-7 5-7 0V32l-3 5c-3 4-8 1-6-4l5-14Z" fill="#e8b48a" stroke="#a8693c" strokeWidth="2" /><path d="M12 0h34v9H12Z" fill="#1d4f91" /></svg>

/** Two rows of socks, one oak gall. Child and Qaspa take turns hiding and guessing, three rounds each. */
export default function Joraben({ age, finish }: GameProps) {
  const { t, n } = useT()
  const p = useProfile()!
  const alive = useAlive()
  const total = age === 0 ? 6 : 10
  const [round, setRound] = useState(0)
  const [score, setScore] = useState<[number, number]>([0, 0])
  const [phase, setPhase] = useState<Phase>('watch')
  const [open, setOpen] = useState<number[]>([])
  const [hand, setHand] = useState(-1)
  const [call, setCall] = useState<'gul' | 'puch' | null>(null)
  const [msg, setMsg] = useState('')
  const spot = useRef(0)
  /** Only the newest hiding round may move the hand. */
  const turn = useRef(0)
  const mine = round % 2 === 0
  const ROUNDS = 6

  const award = (who: 0 | 1, pts: number, text: string) => {
    setScore((s) => (who ? [s[0], s[1] + pts] : [s[0] + pts, s[1]]))
    setMsg(text); setPhase('shown'); setHand(-1)
    play(who ? 'bad' : 'good')
  }

  // Qaspa hides: his hand visits every sock, and lingers a moment where he drops the gall.
  const hide = async () => {
    const me = ++turn.current
    spot.current = rand(total)
    setPhase('watch'); setOpen([]); setCall(null)
    setMsg(t(['باش سەیری دەستەکە بکە…', 'راقب اليد جيدًا…', 'Watch the hand closely…']))
    await wait(700)
    for (const i of range(total)) {
      if (!alive.current || me !== turn.current) return
      setHand(i)
      await wait([430, 330, 260][age] + (i === spot.current ? [620, 330, 170][age] : rand([60, 90, 110][age])))
    }
    if (!alive.current || me !== turn.current) return
    setHand(-1); setPhase('guess'); play('tap')
    setMsg(t(['گوڵ یان پووچ؟', 'گوڵ أم پووچ؟', 'Gul or puch?']))
  }
  const begin = (r: number) => {
    setRound(r); setOpen([]); setCall(null)
    if (r % 2 === 0) void hide()
    else { setPhase('hide'); setMsg(t(['ئێستا نۆرەی تۆیە! مازووەکە لە گۆرەوییەکدا بشارەوە.', 'دورك! خبّئ الحبة في أحد الجوارب.', 'Your turn! Hide the gall in a sock.'])) }
  }
  useEffect(() => { void hide() }, []) // eslint-disable-line

  // Qaspa guesses: he clears a few socks with puch, then calls gul.
  const answer = async () => {
    setPhase('cpu'); setMsg(t(['قاسپە بیر دەکاتەوە…', 'قاسبة يفكّر…', 'Qaspa is thinking…']))
    const stop = total - 2 - rand(total - 3)
    let left = range(total)
    const seen: number[] = []
    for (;;) {
      await wait(900)
      if (!alive.current) return
      const i = choose(left)
      const gul = left.length <= stop || left.length === 1
      setOpen([...seen, i]); seen.push(i); left = left.filter((x) => x !== i)
      const hit = i === spot.current
      if (gul) return hit
        ? award(1, 10 - (seen.length - 1), t(['قاسپە وتی گوڵ و دۆزییەوە!', 'قال قاسبة «گوڵ» ووجدها!', 'Qaspa said gul and found it!']))
        : award(0, 10, t(['قاسپە وتی گوڵ، بەڵام هەڵە بوو! ١٠ خاڵ بۆ تۆ', 'قال قاسبة «گوڵ» وأخطأ! ١٠ نقاط لك', 'Qaspa said gul and was wrong! 10 points for you']))
      if (hit) return award(0, 10, t(['قاسپە بە هەڵە پووچی وت! ١٠ خاڵ بۆ تۆ', 'أخطأ قاسبة بقوله «پووچ»! ١٠ نقاط لك', 'Qaspa said puch by mistake! 10 points for you']))
      play('move')
      setMsg(t(['قاسپە: پووچ!', 'قاسبة: پووچ!', 'Qaspa: puch!']))
    }
  }
  const tap = (i: number) => {
    if (open.includes(i)) return
    if (phase === 'hide') { spot.current = i; play('move'); void answer(); return }
    if (phase !== 'guess' || !call) return
    const now = [...open, i]
    setOpen(now)
    const hit = i === spot.current
    if (call === 'gul') {
      if (hit) { const pts = 10 - open.length; award(0, pts, t([`گوڵ! ${n(pts)} خاڵت بردەوە`, `گوڵ! ربحت ${n(pts)} نقاط`, `Gul! You win ${pts} points`])) }
      else award(1, 10, t(['لەوێ نەبوو! خاڵەکان بۆ قاسپە', 'لم تكن هناك! النقاط لقاسبة', 'Not there! The points go to Qaspa']))
    } else if (hit) award(1, 10, t(['ئای! مازووەکە لەوێ بوو. خاڵەکان بۆ قاسپە', 'آه! كانت هناك. النقاط لقاسبة', 'Oh! It was in there. The points go to Qaspa']))
    else { play('move'); setCall(now.length === total - 1 ? 'gul' : null); setMsg(t(['پووچە! باشە. ئێستا گوڵ یان پووچ؟', 'فارغ! جيد. والآن گوڵ أم پووچ؟', 'Empty! Good. Now gul or puch?'])) }
  }
  const next = () => {
    if (round + 1 < ROUNDS) return begin(round + 1)
    finish(score[0] > score[1] ? 3 : score[0] >= score[1] * 0.6 ? 2 : 1)
  }

  return (
    <div className="mx-auto max-w-2xl" data-phase={phase} data-spot={import.meta.env.DEV ? spot.current : undefined}>
      <div className="flex items-center justify-between font-kufi text-2xl font-extrabold">
        <span className="flex items-center gap-2"><Avatar id={p.avatar} size={48} />{n(score[0])}</span>
        <span className="text-base text-soft">{n(round + 1)} / {n(ROUNDS)}</span>
        <span className="flex items-center gap-2">{n(score[1])}<Avatar id="qaspa" size={48} /></span>
      </div>
      <p aria-live="polite" className="my-3 grid min-h-16 place-items-center text-center font-kufi text-lg font-bold">{msg}</p>
      <div className={`grid gap-x-1 gap-y-3 rounded-3xl bg-[#7f1d1d] p-3 pt-6 ${total === 6 ? 'grid-cols-3' : 'grid-cols-5'}`} style={{ backgroundImage: 'repeating-linear-gradient(45deg,#0000 0 14px,#facc1522 14px 20px)' }}>
        {range(total).map((i) => {
          const [a, b] = DYES[i % 5]
          const shown = open.includes(i)
          const gall = (phase === 'shown' || shown) && spot.current === i
          return (
            <button key={i} data-sock={i} onClick={() => tap(i)} disabled={shown || phase === 'watch' || phase === 'cpu' || phase === 'shown'} aria-label={`${t(['گۆرەوی', 'جورب', 'Sock'])} ${n(i + 1)}`} className="relative mx-auto aspect-[4/5] w-full max-w-28 rounded-2xl">
              <span className="block size-full transition-all duration-300" style={{ transform: shown ? 'translateY(8%) rotate(14deg)' : hand === i ? 'scale(1.06)' : undefined, opacity: shown && !gall ? 0.35 : 1 }}><Sock color={a} accent={b} /></span>
              {hand === i && <span className="absolute -top-7 left-1/2 w-3/5 -translate-x-1/2"><Hand /></span>}
              {gall && <span className="absolute bottom-1 left-1/2 w-1/2 -translate-x-1/2" style={{ animation: 'stamp .35s' }}><Gall /></span>}
            </button>
          )
        })}
      </div>
      <div className="mt-5 min-h-24">
        {phase === 'guess' && (
          <div className="grid grid-cols-2 gap-3">
            <button className="btn btn-sun flex-col !gap-0 py-2" data-call="gul" aria-pressed={call === 'gul'} style={call === 'gul' ? { outline: '4px solid #14352a' } : undefined} onClick={() => { play('tap'); setCall('gul') }}><span className="text-2xl">گوڵ</span><small>{t(['لێرەیە!', 'هنا!', 'It’s here!'])}</small></button>
            <button className="btn btn-plain flex-col !gap-0 py-2" data-call="puch" aria-pressed={call === 'puch'} style={call === 'puch' ? { outline: '4px solid #14352a' } : undefined} onClick={() => { play('tap'); setCall('puch') }}><span className="text-2xl">پووچ</span><small>{t(['بەتاڵە', 'فارغ', 'It’s empty'])}</small></button>
            {call && <p className="col-span-2 text-center font-semibold">{t(['ئێستا گۆرەوییەک هەڵبژێرە', 'اختر جوربًا الآن', 'Now choose a sock'])}</p>}
          </div>
        )}
        {phase === 'shown' && <button className="btn w-full" data-next onClick={next}>{t(['بەردەوام بە', 'متابعة', 'Continue'])}</button>}
        {(phase === 'watch' || phase === 'cpu') && <Qaspa size={92} mood="think" className="mx-auto" />}
        {phase === 'hide' && mine === false && <Qaspa size={92} className="mx-auto" />}
      </div>
    </div>
  )
}
