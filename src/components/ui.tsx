import { useEffect, useMemo, type ReactNode } from 'react'
import { Star } from 'lucide-react'
import { useT } from '../lib/i18n'
import { play } from '../lib/sound'
import { catById, type Game } from '../data/games'
import { AGES, UI } from '../lib/i18n'
import { pic } from '../art/pic'
import { GameArt } from '../art/gameArt'
import { useProfile } from '../lib/store'
import { Band } from '../art/scene'

export const Stars = ({ n, size = 18 }: { n: number; size?: number }) => {
  const { n: num, t } = useT()
  return (
    <span className="inline-flex" role="img" aria-label={`${num(n)} ${t(UI.stars)}`}>
      {[1, 2, 3].map((i) => <Star key={i} size={size} strokeWidth={2.4} className={i <= n ? 'fill-sun text-amber-600' : 'fill-stone-100 text-stone-400'} />)}
    </span>
  )
}

export const Coin = ({ size = 22 }: { size?: number }) => <img src={pic('coin')} alt="" width={size} height={size} className="shrink-0" />

export const CoinCount = ({ v, size }: { v: number; size?: number }) => {
  const { n, t } = useT()
  return <span className="inline-flex items-center gap-1 font-kufi font-bold" aria-label={`${n(v)} ${t(UI.coins)}`}><Coin size={size} />{n(v)}</span>
}

const PIECES = ['#dc2626', '#facc15', '#16a34a', '#38bdf8', '#fb923c', '#fff']
/** Falling kilim diamonds. */
export function Confetti() {
  const bits = useMemo(() => Array.from({ length: 46 }, (_, i) => ({ left: Math.random() * 100, delay: Math.random() * 0.9, dur: 2.2 + Math.random() * 1.8, size: 9 + Math.random() * 13, color: PIECES[i % 6] })), [])
  return (
    <div className="pointer-events-none fixed inset-0 z-50 overflow-hidden" aria-hidden="true">
      {bits.map((b, i) => (
        <i key={i} className="absolute -top-8" style={{ left: `${b.left}%`, animation: `fall ${b.dur}s ${b.delay}s cubic-bezier(.3,.2,.7,1) forwards` }}>
          <b className="block rotate-45" style={{ width: b.size, height: b.size, background: b.color }} />
        </i>
      ))}
    </div>
  )
}

export function Modal({ children, onClose, label }: { children: ReactNode; onClose?: () => void; label: string }) {
  useEffect(() => {
    const key = (e: KeyboardEvent) => e.key === 'Escape' && onClose?.()
    addEventListener('keydown', key)
    return () => removeEventListener('keydown', key)
  }, [onClose])
  return (
    <div className="fixed inset-0 z-40 grid place-items-center overflow-y-auto bg-[#14352a]/60 p-4" style={{ animation: 'appear .2s' }} onClick={(e) => e.target === e.currentTarget && onClose?.()}>
      <div role="dialog" aria-modal="true" aria-label={label} className="w-full max-w-md rounded-[2rem] bg-paper p-6 text-center">{children}</div>
    </div>
  )
}

export function GameCard({ game }: { game: Game }) {
  const { t } = useT()
  const p = useProfile()
  const cat = catById(game.cat)
  const best = p?.best[game.id]
  return (
    <a href={`#/play/${game.id}`} onClick={() => play('tap')} className="group block rounded-3xl transition-transform active:scale-[.97]">
      <div className="teeth-b relative rounded-t-3xl px-3 pb-6 pt-4" style={{ background: cat.color }}>
        <GameArt id={game.id} className="mx-auto h-24 w-full transition-transform duration-200 group-hover:scale-105 sm:h-28" />
        {p && game.from > p.age && <span className="absolute start-2 top-2 rounded-lg bg-white/90 px-2 text-xs font-bold">{t(AGES[game.from].range)}</span>}
      </div>
      <div className="px-1 pt-1.5 text-center">
        <h3 className="text-[0.95rem] leading-snug sm:text-base">{t(game.title)}</h3>
        {best ? <Stars n={best} size={16} /> : null}
      </div>
    </a>
  )
}

export const GameGrid = ({ games }: { games: Game[] }) => (
  <div className="grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-3 lg:grid-cols-4">{games.map((g) => <GameCard key={g.id} game={g} />)}</div>
)

export const Section = ({ title, children, more }: { title: string; children: ReactNode; more?: ReactNode }) => (
  <section className="mt-9">
    <div className="mb-4 flex items-end justify-between gap-3"><h2 className="text-xl sm:text-2xl">{title}</h2>{more}</div>
    {children}
  </section>
)

export const PageTitle = ({ title, text, children }: { title: string; text?: string; children?: ReactNode }) => (
  <header className="mb-6 overflow-hidden rounded-3xl bg-[#14532d] text-white">
    <div className="flex items-center justify-between gap-4 px-5 pb-4 pt-5">
      <div><h1 className="text-2xl sm:text-3xl">{title}</h1>{text && <p className="mt-1 max-w-prose text-white/90">{text}</p>}</div>
      {children}
    </div>
    <Band className="block" />
  </header>
)

export function Choice<V extends string | number>({ options, value, onChange, label }: { options: { v: V; name: ReactNode }[]; value: V; onChange: (v: V) => void; label: string }) {
  return (
    <div role="radiogroup" aria-label={label} className="flex flex-wrap justify-center gap-2">
      {options.map((o) => (
        <button key={o.v} role="radio" aria-checked={value === o.v} onClick={() => { play('tap'); onChange(o.v) }}
          className={`min-h-[46px] rounded-xl px-4 font-kufi text-sm font-bold ${value === o.v ? 'bg-ink text-white' : 'bg-white text-ink ring-2 ring-line ring-inset'}`}>{o.name}</button>
      ))}
    </div>
  )
}
