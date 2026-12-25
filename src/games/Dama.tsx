import { useEffect, useRef, useState } from 'react'
import { apply, count, keyOf, legalMoves, outcome, startBoard, type Move, type Side } from '../engine/dama'
import { damaMove } from '../engine/ai'
import { UI, useT } from '../lib/i18n'
import { play } from '../lib/sound'
import { range, wait } from '../lib/util'
import { NICKS } from '../lib/rewards'
import { useProfile } from '../lib/store'
import { pic } from '../art/pic'
import { Avatar } from '../art/animals'
import { MatchTools, Setup, matchStars, seatNames, useAlive, type Level, type Mode } from './match'
import type { GameProps } from './types'

interface Snap { b: number[]; ids: number[]; side: Side; keys: string[]; quiet: number }
const fresh = (): Snap => { const b = startBoard(); return { b, ids: b.map((p, i) => (p ? i + 1 : 0)), side: 1, keys: [], quiet: 0 } }

const art = (v: number) => pic(`dama-${v > 0 ? 'white' : 'red'}-${Math.abs(v) === 2 ? 'king' : 'man'}`)

/** A player's own place at the table: face, name, what to do now, and the pieces taken so far. */
function Seat({ side, name, avatar, turn, text, taken, turned }: { side: Side; name: string; avatar: string; turn: boolean; text: string; taken: number; turned?: boolean }) {
  return (
    <div data-seat={side} className={`dama-seat ${turned ? 'rotate-180' : ''} ${turn ? 'bg-sun' : 'bg-white ring-2 ring-line ring-inset'}`}>
      <span className="relative shrink-0"><Avatar id={avatar} size={54} /><img src={art(side)} alt="" className="absolute -bottom-1.5 -end-2 size-7" /></span>
      <span className="grid min-w-0 flex-1"><b className="truncate font-kufi leading-snug">{name}</b><span aria-live="polite" className="min-h-6 truncate font-semibold">{text}</span></span>
      <span className="dama-taken" aria-hidden="true">{range(taken).map((i) => <img key={i} src={art(-side)} alt="" />)}</span>
    </div>
  )
}

export default function Dama({ age, finish }: GameProps) {
  const [cfg, setCfg] = useState<{ mode: Mode; level: Level } | null>(null)
  return cfg ? <Table {...cfg} age={age} finish={finish} /> : <Setup age={age} askNames onStart={(mode, level) => setCfg({ mode, level })} />
}

function Table({ mode, level, age, finish }: GameProps & { mode: Mode; level: Level }) {
  const { t, n } = useT()
  const alive = useAlive()
  const [s, setS] = useState(fresh)
  const [past, setPast] = useState<Snap[]>([])
  /** Squares already walked by the piece in hand; empty when nothing is picked up. */
  const [path, setPath] = useState<number[]>([])
  const [busy, setBusy] = useState(false)
  const [last, setLast] = useState<number[]>([])
  const game = useRef(0)
  const before = path.length > 1 ? past[past.length - 1] : s
  const moves = legalMoves(before.b, s.side)
  const result = path.length > 1 || busy ? null : outcome(s.b, s.side, s.keys, s.quiet)
  const live = moves.filter((m) => path.every((q, i) => m.path[i] === q))
  const targets = path.length ? [...new Set(live.map((m) => m.path[path.length]))] : []
  const human = !busy && !result && (mode === 'friend' || s.side === 1)
  const mustTake = moves.length > 0 && moves[0].caps.length > 0

  const hop = (x: Snap, m: Move, i: number): Snap => {
    const b = [...x.b], ids = [...x.ids]
    const from = m.path[i], to = m.path[i + 1]
    b[to] = b[from]; ids[to] = ids[from]; b[from] = 0; ids[from] = 0
    if (m.caps[i] !== undefined) { b[m.caps[i]] = 0; ids[m.caps[i]] = 0 }
    return { ...x, b, ids }
  }
  /** Walks a move from step `at` to its end, then passes the turn. */
  const run = async (origin: Snap, now: Snap, m: Move, at: number) => {
    const g = game.current
    setBusy(true)
    let x = now
    for (let i = at; i < m.path.length - 1; i++) {
      x = hop(x, m, i)
      setS(x); setLast([m.path[0], m.path[i + 1]])
      play(m.caps.length ? 'capture' : 'move')
      await wait(300)
      if (!alive.current || g !== game.current) return
    }
    const end = apply(origin.b, m)
    if (end.join() !== x.b.join()) play('star') // crowned
    const progress = m.caps.length > 0 || Math.abs(origin.b[m.path[0]]) === 1
    setPath([])
    setS({ b: end, ids: x.ids, side: -origin.side as Side, keys: progress ? [] : [...origin.keys, keyOf(origin.b, origin.side)], quiet: progress ? 0 : origin.quiet + 1 })
    setBusy(false)
  }

  useEffect(() => {
    if (mode !== 'cpu' || s.side !== -1 || busy || result) return
    const g = game.current
    void (async () => {
      const [m] = await Promise.all([damaMove(s.b, -1, level), wait(550)])
      if (alive.current && g === game.current && m) void run(s, s, m, 0)
    })()
    // One reply per position.
  }, [s, busy, mode, level]) // eslint-disable-line

  useEffect(() => {
    if (!result) return
    const h = setTimeout(() => finish(matchStars(result, mode, level, age)), 1900)
    return () => clearTimeout(h)
  }, [result]) // eslint-disable-line

  const tap = (q: number) => {
    if (!human) return
    if (targets.includes(q)) {
      const nextPath = [...path, q]
      const left = live.filter((m) => m.path[path.length] === q)
      const origin = path.length === 1 ? s : before
      if (path.length === 1) setPast([...past, s])
      if (left.length === 1) return void run(origin, s, left[0], path.length - 1)
      // Several ways to go on: make this jump and let the child choose the next.
      const x = hop(s, left[0], path.length - 1)
      setS(x); setPath(nextPath); play('capture')
      return
    }
    if (path.length > 1) return
    if (moves.some((m) => m.path[0] === q)) { play('tap'); setPath([q]) } else setPath([])
  }
  const undo = () => {
    // Against the computer, go back to the child's own last turn.
    const x = past[past.length - 1]
    if (!x) return
    game.current++
    setPast(past.slice(0, -1)); setS(x); setPath([]); setBusy(false); setLast([])
  }
  const restart = () => { game.current++; setS(fresh()); setPast([]); setPath([]); setBusy(false); setLast([]) }

  const p = useProfile()!
  const friend = mode === 'friend'
  const names: Record<Side, string> = { 1: (friend && seatNames[0]) || t(NICKS[p.nick]), [-1]: friend ? seatNames[1] || t(['هاوڕێکەم', 'صديقي', 'My friend']) : t(['قاسپە', 'قاسبة', 'Qaspa']) } as Record<Side, string>
  const say = (side: Side) => {
    if (result) return result === 'draw' ? t(UI.draw) : result === side ? t(UI.youWon) : side === 1 && !friend ? t(UI.youLost) : t(['ئەمجارە نەبوو', 'ليس هذه المرة', 'Not this time'])
    if (s.side !== side) return ''
    if (side === -1 && !friend) return t(UI.cpuTurn)
    return human && mustTake ? t(['دەبێت بیخۆیت!', 'الأكل إجباري!', 'You must take!']) : t(UI.yourTurn)
  }
  const seat = (side: Side) => <Seat side={side} name={names[side]} avatar={side === 1 ? p.avatar : friend ? (p.avatar === 'fox' ? 'rabbit' : 'fox') : 'qaspa'} turn={!result && s.side === side} text={say(side)} taken={16 - count(s.b, -side as Side)} turned={friend && side === -1} />
  const pieces = range(64).filter((i) => s.ids[i]).sort((a, b) => s.ids[a] - s.ids[b])
  return (
    <div className="dama-table">
      {seat(-1)}
      <div className="dama-board" dir="ltr" style={{ backgroundImage: `url(${pic('dama-board')})` }} data-board="dama" data-side={s.side} data-busy={busy || undefined}>
        <div className="absolute inset-[5.26%] grid grid-cols-8 grid-rows-8">
          {range(64).map((i) => {
            const can = human && !path.length && moves.some((m) => m.path[0] === i)
            const to = targets.includes(i)
            return (
              <button key={i} data-sq={i} data-can={can || undefined} data-to={to || undefined} onClick={() => tap(i)} aria-label={`${n((i % 8) + 1)}، ${n(8 - (i >> 3))}`}
                className="relative" style={{ background: path[path.length - 1] === i ? '#fde04799' : last.includes(i) ? '#fff3' : undefined, boxShadow: can && mustTake ? 'inset 0 0 0 4px #ea580c' : undefined }}>
                {to && <span className="absolute inset-[29%] rounded-full bg-[#22c55e] ring-4 ring-white/80" />}
              </button>
            )
          })}
          {pieces.map((i) => {
            const on = path[path.length - 1] === i
            return (
              <div key={s.ids[i]} className="pointer-events-none absolute grid size-[12.5%] place-items-center transition-all duration-[260ms]" style={{ left: `${(i % 8) * 12.5}%`, top: `${(i >> 3) * 12.5}%`, zIndex: on ? 2 : 1, transform: on ? 'translateY(-9%) scale(1.12)' : undefined }}>
                <img src={art(s.b[i])} alt="" draggable={false} className="w-[93%]" style={{ filter: 'drop-shadow(0 .28em .22em #0009)' }} />
              </div>
            )
          })}
        </div>
      </div>
      {seat(1)}
      <MatchTools onUndo={undo} canUndo={past.length > 0 && !result && path.length < 2 && !(busy && mode === 'friend')} onRestart={restart} />
    </div>
  )
}
