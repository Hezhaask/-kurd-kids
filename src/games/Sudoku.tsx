import { useState } from 'react'
import { Eraser, Lightbulb } from 'lucide-react'
import { UI, useT } from '../lib/i18n'
import { play } from '../lib/sound'
import { range } from '../lib/util'
import { boxOf, conflicts, makeSudoku } from '../engine/sudoku'
import { useAlive } from './match'
import { starsFor, type GameProps } from './types'

const FRUIT = ['', '🍎', '🍇', '🍋', '🍉']

export default function SudokuGame({ age, finish }: GameProps) {
  const { t, n } = useT()
  const alive = useAlive()
  const [s] = useState(() => makeSudoku(age))
  const [cells, setCells] = useState(s.given)
  const [sel, setSel] = useState(() => s.given.indexOf(0))
  const [slips, setSlips] = useState(0)
  const show = (v: number) => (v ? (age === 0 ? FRUIT[v] : n(v)) : '')
  const put = (v: number, isHint = false) => {
    if (sel < 0 || s.given[sel]) return
    const next = [...cells]
    next[sel] = v
    setCells(next)
    const bad = v > 0 && (conflicts(next, sel, v, s) || v !== s.solution[sel])
    const sl = slips + (bad || isHint ? 1 : 0)
    setSlips(sl)
    play(bad ? 'bad' : v ? 'good' : 'tap')
    if (next.every((x, i) => x === s.solution[i])) setTimeout(() => alive.current && finish(starsFor(sl, 2, 6)), 900)
    else if (!bad && v) setSel(next.findIndex((x, i) => !x && i > sel) >= 0 ? next.findIndex((x, i) => !x && i > sel) : next.indexOf(0) >= 0 ? next.indexOf(0) : sel)
  }
  const { size, bw, bh } = s
  return (
    <div className="mx-auto max-w-lg text-center">
      <div dir="ltr" className="mx-auto grid aspect-square w-full max-w-[min(100%,calc(100dvh-330px))] min-w-[290px] overflow-hidden rounded-2xl border-4 border-[#0c4a6e] bg-[#0c4a6e]" style={{ gridTemplateColumns: `repeat(${size},1fr)` }}>
        {cells.map((v, i) => {
          const r = Math.floor(i / size), c = i % size
          const wrong = v > 0 && !s.given[i] && v !== s.solution[i]
          const near = sel >= 0 && (Math.floor(sel / size) === r || sel % size === c || boxOf(sel, size, bw, bh) === boxOf(i, size, bw, bh))
          return (
            <button key={i} data-cell={i} onClick={() => { play('tap'); setSel(i) }} aria-label={`${n(r + 1)}، ${n(c + 1)}: ${show(v) || '–'}`} className={`grid place-items-center font-kufi font-extrabold leading-none ${size === 4 ? 'text-4xl' : size === 6 ? 'text-3xl' : 'text-xl'}`}
              style={{ background: sel === i ? '#facc15' : wrong ? '#fecaca' : near ? '#e0f2fe' : '#fff', color: wrong ? '#b91c1c' : s.given[i] ? '#14352a' : '#0369a1', borderRight: c < size - 1 ? `${(c + 1) % bw ? 1 : 4}px solid #0c4a6e` : undefined, borderBottom: r < size - 1 ? `${(r + 1) % bh ? 1 : 4}px solid #0c4a6e` : undefined }}>{show(v)}</button>
          )
        })}
      </div>
      <div className={`mt-5 grid gap-2 ${size === 4 ? 'grid-cols-4' : size === 6 ? 'grid-cols-6' : 'grid-cols-9 max-[430px]:grid-cols-5'}`}>{range(size).map((i) => <button key={i} data-put={i + 1} className="option !min-h-14 !px-0 text-2xl" onClick={() => put(i + 1)}>{show(i + 1)}</button>)}</div>
      <div className="mt-5 flex justify-center gap-3">
        <button className="btn btn-plain btn-sm" onClick={() => put(0)}><Eraser size={20} />{t(['سڕینەوە', 'مسح', 'Erase'])}</button>
        <button className="btn btn-plain btn-sm" data-hint onClick={() => put(s.solution[sel], true)}><Lightbulb size={20} />{t(UI.hint)}</button>
      </div>
    </div>
  )
}
