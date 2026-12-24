import { useState, type ReactNode } from 'react'
import { useT } from '../lib/i18n'
import { play } from '../lib/sound'
import { range, sample, shuffle, choose } from '../lib/util'
import { Item } from '../art/items'
import { Avatar } from '../art/animals'
import { useAlive } from './match'
import { starsFor, type GameProps } from './types'

/** A picnic in the hills. Every spot holds one thing; the lower picture changes some of them. */
const SPOTS: { x: number; y: number; s: number; opts: string[] }[] = [
  { x: 6, y: 5, s: 13, opts: ['🌞', '🌙', '⭐'] }, { x: 38, y: 7, s: 13, opts: ['☁️', '🎈', '🪁'] }, { x: 76, y: 6, s: 13, opts: ['🦅', '🦋', '🐝'] },
  { x: 57, y: 20, s: 10, opts: ['🐦', '🦇', '✈️'] }, { x: 4, y: 40, s: 20, opts: ['🌳', '🌲', '🌵'] }, { x: 80, y: 40, s: 17, opts: ['🏠', '⛺', '🕌'] },
  { x: 28, y: 44, s: 13, opts: ['av:goat', 'av:rabbit', 'av:fox'] }, { x: 56, y: 44, s: 13, opts: ['av:kew', 'av:eagle', 'av:bear'] }, { x: 5, y: 76, s: 12, opts: ['🌹', '🌻', '🌷'] },
  { x: 24, y: 72, s: 15, opts: ['it:tea', 'it:pomegranate', 'it:naan'] }, { x: 45, y: 71, s: 15, opts: ['it:daf', 'it:klash', 'it:kilim'] }, { x: 66, y: 74, s: 13, opts: ['🍉', '🍇', '🍎'] }, { x: 84, y: 75, s: 12, opts: ['⚽', '🏀', '🧺'] },
]
const draw = (id: string): ReactNode => id.startsWith('av:') ? <Avatar bare id={id.slice(3)} size={100} /> : id.startsWith('it:') ? <Item id={id.slice(3)} /> : id

const Picture = ({ things, marks, onTap, onMiss }: { things: string[]; marks: number[]; onTap?: (i: number) => void; onMiss?: () => void }) => (
  <div dir="ltr" onClick={onMiss} className="relative aspect-[16/10] w-full overflow-hidden rounded-3xl ring-4 ring-ink [container-type:inline-size]" style={{ background: 'linear-gradient(#bfe9fb 36%,#8fd19e 36% 64%,#5fb878 64%)' }}>
    <svg viewBox="0 0 160 100" className="absolute inset-0" aria-hidden="true"><path d="M50 36V30h6v-6h6v-6h6v-6h8v6h6v6h6v6h6v6ZM96 36v-5h7v-6h7v-5h9v5h7v6h7v5Z" fill="#4f9f78" /><path d="M62 18v-6h20v6h-6v-6h-8v6Z" fill="#fff" /></svg>
    {SPOTS.map((p, i) => (
      <button key={i} disabled={!onTap} data-spot-i={onTap ? i : undefined} aria-label={`${i + 1}`} onClick={(e) => { e.stopPropagation(); onTap?.(i) }} className="absolute grid place-items-center leading-none [&>img]:!size-full"
        style={{ left: `${p.x}%`, top: `${p.y}%`, width: `${p.s}%`, aspectRatio: '1', fontSize: `${p.s * 0.78}cqw` }}>
        {draw(things[i])}
        {marks.includes(i) && <span className="absolute -inset-1.5 rounded-full border-4 border-[#dc2626]" style={{ animation: 'stamp .3s' }} />}
      </button>
    ))}
  </div>
)

export default function Difference({ age, finish }: GameProps) {
  const { t, n } = useT()
  const alive = useAlive()
  const [{ a, b, diff }] = useState(() => {
    const a = SPOTS.map((s) => choose(s.opts))
    const diff = sample(range(SPOTS.length), [3, 5, 7][age])
    return { a, diff, b: a.map((x, i) => (diff.includes(i) ? shuffle(SPOTS[i].opts.filter((o) => o !== x))[0] : x)) }
  })
  const [found, setFound] = useState<number[]>([])
  const [miss, setMiss] = useState(0)
  const tap = (i: number) => {
    if (found.includes(i)) return
    if (!diff.includes(i)) { play('bad'); setMiss(miss + 1); return }
    play('good')
    const f = [...found, i]
    setFound(f)
    if (f.length === diff.length) setTimeout(() => alive.current && finish(starsFor(miss, 1, 4)), 1000)
  }
  return (
    <div className="mx-auto grid max-w-[min(36rem,calc((100dvh-170px)*.76))] gap-3" data-diff={import.meta.env.DEV ? diff.join() : undefined}>
      <Picture things={a} marks={found} />
      <p aria-live="polite" className="text-center font-kufi font-bold">{t(['دۆزرایەوە', 'وجدت', 'Found'])}: {n(found.length)} / {n(diff.length)}</p>
      <Picture things={b} marks={found} onTap={tap} />
    </div>
  )
}
