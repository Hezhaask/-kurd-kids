import { useState } from 'react'
import { play } from '../lib/sound'
import { useT } from '../lib/i18n'
import { choose, range, shuffle } from '../lib/util'
import { ITEMS } from '../art/items'
import { starPath } from '../art/scene'
import { useAlive } from './match'
import { starsFor, type GameProps } from './types'

const Back = ({ sky, ground }: { sky: string; ground: string }) => (
  <><path d="M0 0h120v120H0Z" fill={sky} /><path d={starPath(98, 20, 13)} fill="#facc15" /><path d="M0 84V62h8v-8h8v-8h8v-8h8v-8h10v8h8v8h8v8h8v8h8v-6h8v-6h8v-6h10v6h8v6h8v26Z" fill="#6fb58d" /><path d="M24 38v-8h26v8h-8v-8H32v8Z" fill="#fff" /><path d="M0 84h120v36H0Z" fill={ground} />{range(8).map((i) => <path key={i} d={`M${6 + i * 15} 108l5 5-5 5-5-5Z`} fill={['#dc2626', '#facc15', '#fff'][i % 3]} />)}</>
)
const PICS = [
  { id: 'citadel', sky: '#9bdcf7', ground: '#d8b26a' }, { id: 'bridge', sky: '#fcd9a8', ground: '#58b06f' }, { id: 'newroz', sky: '#3c4d8f', ground: '#2f7d4d' }, { id: 'naan', sky: '#c7f0d4', ground: '#c9945a' },
]

/** Swap pieces until the picture is whole. */
export default function Puzzle({ age, finish }: GameProps) {
  const { n } = useT()
  const alive = useAlive()
  const k = [2, 3, 4][age]
  const [pic] = useState(() => choose(PICS))
  const [tiles, setTiles] = useState(() => { let s: number[]; do s = shuffle(range(k * k)); while (s.filter((x, i) => x === i).length > k * k / 4); return s })
  const [sel, setSel] = useState<number | null>(null)
  const [moves, setMoves] = useState(0)
  const whole = tiles.every((x, i) => x === i)
  const s = 120 / k

  const tap = (i: number) => {
    if (whole) return
    if (sel === null) { play('tap'); return setSel(i) }
    setSel(null)
    if (sel === i) return
    const next = [...tiles]
    ;[next[i], next[sel]] = [next[sel], next[i]]
    setTiles(next); setMoves(moves + 1)
    const ok = next[i] === i || next[sel] === sel
    play(ok ? 'good' : 'move')
    if (next.every((x, j) => x === j)) setTimeout(() => alive.current && finish(starsFor(moves + 1, k * k, k * k * 2)), 1300)
  }
  return (
    <div className="mx-auto max-w-[min(30rem,calc(100dvh-180px))]">
      <div dir="ltr" className="grid aspect-square overflow-hidden rounded-3xl ring-4 ring-ink" style={{ gridTemplateColumns: `repeat(${k},1fr)`, gap: whole ? 0 : 3 }}>
        {tiles.map((v, i) => (
          <button key={i} data-tile={v} onClick={() => tap(i)} aria-label={n(v + 1)} className="relative block" style={{ zIndex: sel === i ? 2 : 1, transform: sel === i ? 'scale(.92)' : undefined, outline: sel === i ? '5px solid #dc2626' : undefined }}>
            <svg viewBox={`${(v % k) * s} ${Math.floor(v / k) * s} ${s} ${s}`} className="block size-full" aria-hidden="true"><Back sky={pic.sky} ground={pic.ground} /><g transform="translate(18 30) scale(.84)">{ITEMS[pic.id].art}</g></svg>
          </button>
        ))}
      </div>
    </div>
  )
}
