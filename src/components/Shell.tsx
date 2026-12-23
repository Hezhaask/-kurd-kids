import type { ReactNode } from 'react'
import { ChartNoAxesColumn, Gamepad2, House, Sun, Trophy, Users, Volume2, VolumeX } from 'lucide-react'
import { UI, useT } from '../lib/i18n'
import { setState, useProfile, useStore } from '../lib/store'
import { play } from '../lib/sound'
import { Avatar } from '../art/animals'
import { CoinCount } from './ui'

const TABS = [
  { to: '', icon: House, name: UI.home },
  { to: 'games', icon: Gamepad2, name: UI.games },
  { to: 'daily', icon: Sun, name: UI.daily },
  { to: 'prizes', icon: Trophy, name: UI.prizes },
  { to: 'progress', icon: ChartNoAxesColumn, name: UI.progress },
] as const

export function Shell({ page, children }: { page: string; children: ReactNode }) {
  const { t } = useT()
  const p = useProfile()!
  const sound = useStore((s) => s.sound)
  const active = page === 'cat' ? 'games' : page
  return (
    <>
      <header className="sticky top-0 z-30 border-b-2 border-line bg-paper pt-[env(safe-area-inset-top)]">
        <div className="mx-auto flex h-16 max-w-5xl items-center gap-2 px-4">
          <a href="#/" className="me-auto font-kufi text-xl font-extrabold text-[#15803d]" dir="ltr">KurdKids</a>
          <nav className="me-auto hidden gap-1 md:flex" aria-label={t(UI.games)}>
            {TABS.map((x) => <a key={x.to} href={`#/${x.to}`} aria-current={active === x.to ? 'page' : undefined} className={`rounded-xl px-3 py-2 font-kufi text-sm font-bold ${active === x.to ? 'bg-ink text-white' : 'hover:bg-line/60'}`}>{t(x.name)}</a>)}
          </nav>
          <CoinCount v={p.coins} />
          <button className="icon-btn" aria-pressed={sound} aria-label={t(sound ? UI.soundOn : UI.soundOff)} onClick={() => { setState({ sound: !sound }); play('good') }}>{sound ? <Volume2 /> : <VolumeX />}</button>
          <a href="#/parents" className="icon-btn" aria-label={t(UI.parents)} title={t(UI.parents)}><Users /></a>
          <a href="#/progress" aria-label={t(UI.progress)}><Avatar id={p.avatar} size={42} /></a>
        </div>
      </header>
      <main className="page">{children}</main>
      <nav className="fixed inset-x-0 bottom-0 z-30 border-t-2 border-line bg-paper pb-[env(safe-area-inset-bottom)] md:hidden" aria-label={t(UI.home)}>
        <div className="grid grid-cols-5">
          {TABS.map(({ to, icon: Icon, name }) => {
            const on = active === to
            return (
              <a key={to} href={`#/${to}`} onClick={() => play('tap')} aria-current={on ? 'page' : undefined} className={`grid min-h-[64px] place-items-center content-center gap-0.5 px-0.5 text-center font-kufi text-[0.68rem] font-bold leading-tight ${on ? 'text-[#15803d]' : 'text-soft'}`}>
                <Icon size={25} strokeWidth={on ? 2.8 : 2} className={on ? 'fill-green-200' : ''} />{t(name)}
              </a>
            )
          })}
        </div>
      </nav>
    </>
  )
}
