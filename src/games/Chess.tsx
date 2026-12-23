import { useEffect, useRef, useState } from 'react'
import { apply, inCheck, keyOf, legalMoves, outcome, start, type Move, type Pos } from '../engine/chess'
import { chessMove } from '../engine/ai'
import { UI, useT, type Tri } from '../lib/i18n'
import { play } from '../lib/sound'
import { range, wait } from '../lib/util'
import { MatchBar, MatchTools, Setup, matchStars, useAlive, type Level, type Mode } from './match'
import type { GameProps } from './types'

const NAMES: Tri[] = [['', '', ''], ['سەرباز', 'بيدق', 'Pawn'], ['ئەسپ', 'حصان', 'Knight'], ['فیل', 'فيل', 'Bishop'], ['قەڵا', 'قلعة', 'Rook'], ['وەزیر', 'وزير', 'Queen'], ['شا', 'ملك', 'King']]
const SHAPE = [
  '',
  'M30 12a8 8 0 0 1 5 14l5 4h-5c0 8 3 12 8 18H17c5-6 8-10 8-18h-5l5-4a8 8 0 0 1 5-14Z',
  'M18 48c0-10 6-13 7-20l-7 5-6-6c2-9 9-15 17-17l2-5 4 5c10 3 14 14 11 24-1 6 0 9 2 14Z',
  'M30 6a4 4 0 0 1 3 7c8 6 10 15 3 23 1 5 4 8 7 12H17c3-4 6-7 7-12-7-8-5-17 3-23a4 4 0 0 1 3-7Z',
  'M15 10h7v5h5v-5h6v5h5v-5h7v12l-5 4 2 22H18l2-22-5-4Z',
  'M30 8l5 14 9-9-2 15 9-6-8 26H17L9 22l9 6-2-15 9 9Z',
  'M27 4h6v5h5v6h-5v5c10-4 18 1 17 10-1 8-7 12-7 18H17c0-6-6-10-7-18-1-9 7-14 17-10v-5h-5V9h5Z',
]
const Man = ({ v }: { v: number }) => (
  <svg viewBox="0 0 60 60" className="size-full"><g fill={v > 0 ? '#fffaf0' : '#2b3a35'} stroke={v > 0 ? '#4a3b28' : '#0d1613'} strokeWidth="2.5" strokeLinejoin="round"><path d={SHAPE[Math.abs(v)]} /><rect x="13" y="47" width="34" height="8" rx="4" /></g>{Math.abs(v) === 2 && <circle cx="28" cy="20" r="2.4" fill={v > 0 ? '#4a3b28' : '#fff'} />}</svg>
)

interface Snap { pos: Pos; ids: number[]; keys: string[] }
const fresh = (): Snap => { const pos = start(); return { pos, ids: pos.b.map((p, i) => (p ? i + 1 : 0)), keys: [] } }

export default function Chess({ age, finish }: GameProps) {
  const [cfg, setCfg] = useState<{ mode: Mode; level: Level } | null>(null)
  return cfg ? <Table {...cfg} age={age} finish={finish} /> : <Setup age={age} onStart={(mode, level) => setCfg({ mode, level })} />
}

function Table({ mode, level, age, finish }: GameProps & { mode: Mode; level: Level }) {
  const { t, n } = useT()
  const alive = useAlive()
  const [s, setS] = useState(fresh)
  const [past, setPast] = useState<Snap[]>([])
  const [sel, setSel] = useState(-1)
  const [last, setLast] = useState<number[]>([])
  const [promo, setPromo] = useState<{ from: number; to: number } | null>(null)
  const game = useRef(0)
  const { pos } = s
  const result = outcome(pos, s.keys)
  const moves = legalMoves(pos)
  const human = !result && (mode === 'friend' || pos.turn === 1)
  const targets = moves.filter((m) => m.from === sel).map((m) => m.to)
  const check = inCheck(pos)

  const doMove = (m: Move) => {
    const ids = [...s.ids]
    if (Math.abs(pos.b[m.from]) === 1 && m.to === pos.ep) ids[m.to + 8 * pos.turn] = 0
    if (Math.abs(pos.b[m.from]) === 6 && Math.abs(m.to - m.from) === 2) {
      const [a, b] = m.to > m.from ? [m.from + 3, m.from + 1] : [m.from - 4, m.from - 1]
      ids[b] = ids[a]; ids[a] = 0
    }
    ids[m.to] = ids[m.from]; ids[m.from] = 0
    const next = apply(pos, m)
    play(next.half === 0 && pos.b[m.to] ? 'capture' : 'move')
    if (human) setPast([...past, s])
    setS({ pos: next, ids, keys: next.half ? [...s.keys, keyOf(pos)] : [] })
    setSel(-1); setLast([m.from, m.to]); setPromo(null)
  }
  useEffect(() => {
    if (mode !== 'cpu' || pos.turn !== -1 || result) return
    const g = game.current
    void (async () => {
      const [m] = await Promise.all([chessMove(pos, level), wait(600)])
      if (alive.current && g === game.current && m) doMove(m)
    })()
  }, [s]) // eslint-disable-line
  useEffect(() => {
    if (!result) return
    const h = setTimeout(() => finish(matchStars(result, mode, level, age)), 2200)
    return () => clearTimeout(h)
  }, [result]) // eslint-disable-line

  const tap = (q: number) => {
    if (!human) return
    if (targets.includes(q)) {
      const m = moves.find((x) => x.from === sel && x.to === q)!
      return m.promo ? setPromo({ from: sel, to: q }) : doMove(m)
    }
    const own = pos.b[q] * pos.turn > 0
    if (own) play('tap')
    setSel(own ? q : -1)
  }
  const undo = () => {
    const x = past[past.length - 1]
    if (!x) return
    game.current++
    setPast(past.slice(0, -1)); setS(x); setSel(-1); setLast([])
  }
  const restart = () => { game.current++; setS(fresh()); setPast([]); setSel(-1); setLast([]) }
  const lost = (side: number) => { const now = pos.b.filter((x) => x * side > 0).length; return n(now) }
  const over = result && (result === 'draw' ? t(UI.draw) : `${t(['کش و مات!', 'كش مات!', 'Checkmate!'])} ${result === 1 ? t(UI.youWon) : mode === 'cpu' ? t(UI.youLost) : t(['هاوڕێکەت بردیەوە!', 'فاز صديقك!', 'Your friend won!'])}`)
  const pieces = range(64).filter((i) => s.ids[i]).sort((a, b) => s.ids[a] - s.ids[b])
  return (
    <div>
      <MatchBar mode={mode} turn={pos.turn} over={over} chips={['#fffaf0', '#2b3a35']} mine={lost(1)} theirs={lost(-1)} />
      <div className="board relative overflow-hidden rounded-2xl p-[2.5%]" dir="ltr" style={{ background: '#14532d' }} data-board="chess" data-side={pos.turn}>
        <div className="relative grid size-full grid-cols-8 grid-rows-8">
          {range(64).map((i) => {
            const dark = ((i >> 3) + i) % 2 === 1
            const king = check && pos.b[i] === 6 * pos.turn
            return (
              <button key={i} data-sq={i} data-can={(human && moves.some((m) => m.from === i)) || undefined} data-to={targets.includes(i) || undefined} onClick={() => tap(i)} aria-label={`${pos.b[i] ? t(NAMES[Math.abs(pos.b[i])]) : ''} ${'abcdefgh'[i % 8]}${8 - (i >> 3)}`}
                className="relative" style={{ background: king ? '#f87171' : sel === i ? '#facc15' : last.includes(i) ? '#e9d27a' : dark ? '#7fb08d' : '#f3efdc' }}>
                {targets.includes(i) && <span className={`absolute z-[3] rounded-full ${pos.b[i] ? 'inset-[4%] border-[5px] border-[#ea580c]' : 'inset-[32%] bg-[#15803d]'}`} />}
              </button>
            )
          })}
          {pieces.map((i) => <div key={s.ids[i]} className="pointer-events-none absolute size-[12.5%] p-[.6%] transition-all duration-300" style={{ left: `${(i % 8) * 12.5}%`, top: `${(i >> 3) * 12.5}%`, zIndex: 1 }}><Man v={pos.b[i]} /></div>)}
        </div>
        {promo && (
          <div className="absolute inset-0 z-10 grid place-items-center content-center gap-3 bg-[#14352a]/80 text-white">
            <b className="font-kufi text-lg">{t(['سەربازەکەت ببێتە چی؟', 'إلى ماذا يترقى البيدق؟', 'What should your pawn become?'])}</b>
            <div className="flex gap-2">{[5, 4, 3, 2].map((k) => <button key={k} aria-label={t(NAMES[k])} className="size-16 rounded-2xl bg-paper p-1" onClick={() => doMove({ ...promo, promo: k })}><Man v={k * pos.turn} /></button>)}</div>
          </div>
        )}
      </div>
      <p className="mt-3 min-h-7 text-center font-kufi font-bold text-[#b91c1c]">{check && !result && t(['کش! شاکەت بپارێزە', 'كش! احمِ الملك', 'Check! Protect the king'])}{!check && sel >= 0 && <span className="text-soft">{t(NAMES[Math.abs(pos.b[sel])])}</span>}</p>
      <MatchTools onUndo={undo} canUndo={past.length > 0 && !result} onRestart={restart} />
    </div>
  )
}
