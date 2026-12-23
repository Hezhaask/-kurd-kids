import { useEffect, useRef, useState } from 'react'
import { apply, count, keyOf, legalMoves, outcome, startBoard, type Move, type Side } from '../engine/dama'
import { damaMove } from '../engine/ai'
import { UI, useT } from '../lib/i18n'
import { play } from '../lib/sound'
import { range, wait } from '../lib/util'
import { MatchBar, MatchTools, Setup, matchStars, useAlive, type Level, type Mode } from './match'
import type { GameProps } from './types'

interface Snap { b: number[]; ids: number[]; side: Side; keys: string[]; quiet: number }
const fresh = (): Snap => { const b = startBoard(); return { b, ids: b.map((p, i) => (p ? i + 1 : 0)), side: 1, keys: [], quiet: 0 } }

export default function Dama({ age, finish }: GameProps) {
  const [cfg, setCfg] = useState<{ mode: Mode; level: Level } | null>(null)
  return cfg ? <Table {...cfg} age={age} finish={finish} /> : <Setup age={age} onStart={(mode, level) => setCfg({ mode, level })} />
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

  const over = result && (result === 'draw' ? t(UI.draw) : result === 1 ? t(UI.youWon) : mode === 'cpu' ? t(UI.youLost) : t(['هاوڕێکەت بردیەوە!', 'فاز صديقك!', 'Your friend won!']))
  const pieces = range(64).filter((i) => s.ids[i]).sort((a, b) => s.ids[a] - s.ids[b])
  return (
    <div>
      <MatchBar mode={mode} turn={s.side} over={over} chips={['#fff8e6', '#7f1d1d']} mine={n(count(s.b, 1))} theirs={n(count(s.b, -1))} />
      <div className="board relative overflow-hidden rounded-2xl p-[3%]" dir="ltr" style={{ background: '#7c4a22' }} data-board="dama" data-side={s.side} data-busy={busy || undefined}>
        <div className="relative grid size-full grid-cols-8 grid-rows-8 bg-[#f0cf96]">
          {range(64).map((i) => {
            const can = human && !path.length && moves.some((m) => m.path[0] === i)
            return (
              <button key={i} data-sq={i} data-can={can || undefined} data-to={targets.includes(i) || undefined} onClick={() => tap(i)} aria-label={`${n((i % 8) + 1)}، ${n(8 - (i >> 3))}`}
                className="relative" style={{ boxShadow: 'inset 0 0 0 1px #b98848', background: last.includes(i) ? '#e7b766' : undefined }}>
                {targets.includes(i) && <span className="absolute inset-[30%] rounded-full bg-leaf" />}
              </button>
            )
          })}
          {pieces.map((i) => {
            const v = s.b[i]
            const on = path[path.length - 1] === i
            const must = human && mustTake && !path.length && moves.some((m) => m.path[0] === i)
            return (
              <div key={s.ids[i]} className="pointer-events-none absolute size-[12.5%] p-[1.1%] transition-all duration-[260ms]" style={{ left: `${(i % 8) * 12.5}%`, top: `${(i >> 3) * 12.5}%`, zIndex: on ? 2 : 1, transform: on ? 'translateY(-8%) scale(1.08)' : undefined }}>
                <svg viewBox="0 0 60 60" className="size-full overflow-visible">
                  <circle cx="30" cy="34" r="25" fill="#0004" />
                  <circle cx="30" cy="30" r="25" fill={v > 0 ? '#fff8e6' : '#7f1d1d'} stroke={on ? '#16a34a' : must ? '#ea580c' : v > 0 ? '#cdb98c' : '#4c0f0f'} strokeWidth={on || must ? 5 : 3} />
                  <path d="M30 14 46 30 30 46 14 30Z" fill="none" stroke={v > 0 ? '#d9b56b' : '#c65353'} strokeWidth="3" />
                  {Math.abs(v) === 2 && <path d="M13 42V19l9 8 8-14 8 14 9-8v23Z" fill="#facc15" stroke="#8a5b06" strokeWidth="2.5" strokeLinejoin="round" />}
                </svg>
              </div>
            )
          })}
        </div>
      </div>
      <p className="mt-3 min-h-7 text-center font-semibold text-[#b45309]">{human && mustTake && t(['دەبێت بیخۆیت!', 'الأكل إجباري!', 'You must take!'])}</p>
      <MatchTools onUndo={undo} canUndo={past.length > 0 && !result && path.length < 2 && !(busy && mode === 'friend')} onRestart={restart} />
    </div>
  )
}
