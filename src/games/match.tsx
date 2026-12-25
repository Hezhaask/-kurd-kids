import { useEffect, useRef, useState } from 'react'
import { RotateCcw, Undo2 } from 'lucide-react'
import { UI, useT } from '../lib/i18n'
import type { Age } from '../lib/util'
import { Choice } from '../components/ui'
import { Qaspa } from '../art/animals'

export type Mode = 'cpu' | 'friend'
export type Level = 0 | 1 | 2

/** What two players called themselves. Kept only while the app is open and never saved. */
export const seatNames: [string, string] = ['', '']

/** Asks who to play against before a board game, and with askNames also what the two players are called. */
export function Setup({ age, onStart, askNames }: { age: Age; onStart: (m: Mode, l: Level) => void; askNames?: boolean }) {
  const { t } = useT()
  const [mode, setMode] = useState<Mode>('cpu')
  const [level, setLevel] = useState<Level>(age)
  return (
    <div className="mx-auto grid max-w-md gap-6 pt-4 text-center">
      <Qaspa size={150} className="mx-auto" wave />
      <Choice label={t(UI.start)} value={mode} onChange={setMode} options={[{ v: 'cpu', name: t(UI.vsCpu) }, { v: 'friend', name: t(UI.vsFriend) }]} />
      {mode === 'cpu' && <Choice label={t(UI.level)} value={level} onChange={setLevel} options={[{ v: 0, name: t(UI.easy) }, { v: 1, name: t(UI.medium) }, { v: 2, name: t(UI.hard) }]} />}
      {askNames && mode === 'friend' && (
        <div className="grid grid-cols-2 gap-3">
          {[0, 1].map((i) => (
            <label key={i} className="grid gap-1.5 font-kufi text-sm font-bold">{t(i ? ['یاریزانی سەرەوە', 'اللاعب في الأعلى', 'Top player'] : ['یاریزانی خوارەوە', 'اللاعب في الأسفل', 'Bottom player'])}
              <input data-name={i} defaultValue={seatNames[i]} maxLength={14} autoComplete="off" placeholder={t(['ناو', 'الاسم', 'Name'])} onChange={(e) => { seatNames[i] = e.target.value.trim() }} className="h-14 w-full min-w-0 rounded-2xl bg-white px-3 text-center text-lg ring-2 ring-line ring-inset" />
            </label>
          ))}
        </div>
      )}
      <button className="btn text-xl" onClick={() => onStart(mode, level)} data-go>{t(UI.start)}</button>
    </div>
  )
}

export const matchStars = (result: 1 | -1 | 'draw', mode: Mode, level: Level, age: Age) =>
  mode === 'friend' ? 2 : result === 1 ? (level >= Math.min(age, 1) ? 3 : 2) : result === 'draw' ? 2 : 1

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
