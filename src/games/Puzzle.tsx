import { useState } from 'react'
import { play } from '../lib/sound'
import { useT } from '../lib/i18n'
import { choose, range, shuffle } from '../lib/util'
import { pic } from '../art/pic'
import { useAlive } from './match'
import { starsFor, type GameProps } from './types'

const PICS = ['spring', 'newroz', 'winter', 'night']

/** Swap pieces until the picture is whole. */
export default function Puzzle({ age, finish }: GameProps) {
  const { n } = useT()
  const alive = useAlive()
  const k = [2, 3, 4][age]
  const [src] = useState(() => pic(`scene-${choose(PICS)}`))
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
            <svg viewBox={`${(v % k) * s} ${Math.floor(v / k) * s} ${s} ${s}`} className="block size-full" aria-hidden="true"><image href={src} width="120" height="120" preserveAspectRatio="xMidYMid slice" /></svg>
          </button>
        ))}
      </div>
    </div>
  )
}
