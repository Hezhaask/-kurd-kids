import { useEffect, useRef, useState, type ReactNode } from 'react'
import { RotateCcw, Undo2 } from 'lucide-react'
import { UI, useT } from '../lib/i18n'
import type { Age } from '../lib/util'
import { Choice } from '../components/ui'
import { Avatar, Qaspa } from '../art/animals'
import { useProfile } from '../lib/store'

export type Mode = 'cpu' | 'friend'
export type Level = 0 | 1 | 2

/** Asks who to play against before a board game. */
export function Setup({ age, onStart }: { age: Age; onStart: (m: Mode, l: Level) => void }) {
  const { t } = useT()
  const [mode, setMode] = useState<Mode>('cpu')
  const [level, setLevel] = useState<Level>(age)
  return (
    <div className="mx-auto grid max-w-md gap-6 pt-4 text-center">
      <Qaspa size={150} className="mx-auto" wave />
      <Choice label={t(UI.start)} value={mode} onChange={setMode} options={[{ v: 'cpu', name: t(UI.vsCpu) }, { v: 'friend', name: t(UI.vsFriend) }]} />
      {mode === 'cpu' && <Choice label={t(UI.level)} value={level} onChange={setLevel} options={[{ v: 0, name: t(UI.easy) }, { v: 1, name: t(UI.medium) }, { v: 2, name: t(UI.hard) }]} />}
      <button className="btn text-xl" onClick={() => onStart(mode, level)} data-go>{t(UI.start)}</button>
    </div>
  )
}

export const matchStars = (result: 1 | -1 | 'draw', mode: Mode, level: Level, age: Age) =>
  mode === 'friend' ? 2 : result === 1 ? (level >= Math.min(age, 1) ? 3 : 2) : result === 'draw' ? 2 : 1

export function MatchBar({ mode, turn, over, mine, theirs, chips }: { mode: Mode; turn: 1 | -1; over: ReactNode; mine: ReactNode; theirs: ReactNode; chips: [string, string] }) {
  const { t } = useT()
  const p = useProfile()!
  const seat = (on: boolean, face: ReactNode, chip: string, extra: ReactNode) => (
    <div className={`flex items-center gap-2 rounded-2xl p-1.5 pe-3 ${on ? 'bg-sun' : 'bg-white ring-2 ring-line ring-inset'}`}>
      {face}<i className="size-5 rounded-full ring-2 ring-stone-500" style={{ background: chip }} /><b className="font-kufi">{extra}</b>
    </div>
  )
  return (
    <div className="mb-3">
      <div className="flex items-center justify-between gap-2">
        {seat(!over && turn === 1, <Avatar id={p.avatar} size={42} />, chips[0], mine)}
        {seat(!over && turn === -1, mode === 'cpu' ? <Avatar id="qaspa" size={42} /> : <Avatar id="fox" size={42} />, chips[1], theirs)}
      </div>
      <p aria-live="polite" className="mt-2 min-h-8 text-center font-kufi text-lg font-bold">{over || (turn === 1 ? t(UI.yourTurn) : mode === 'cpu' ? t(UI.cpuTurn) : t(['نۆرەی هاوڕێکەتە', 'دور صديقك', 'Your friend’s turn']))}</p>
    </div>
  )
}

export function MatchTools({ onUndo, canUndo, onRestart }: { onUndo: () => void; canUndo: boolean; onRestart: () => void }) {
  const { t } = useT()
  return (
    <div className="mt-5 flex justify-center gap-3">
      <button className="btn btn-plain btn-sm" disabled={!canUndo} onClick={onUndo}><Undo2 size={20} />{t(UI.undo)}</button>
      <button className="btn btn-plain btn-sm" onClick={onRestart}><RotateCcw size={20} />{t(UI.restart)}</button>
    </div>
  )
}

/** True until the component goes away; stops slow animations and AI replies from landing later. */
export function useAlive() {
  const alive = useRef(true)
  useEffect(() => { alive.current = true; return () => { alive.current = false } }, [])
  return alive
}
