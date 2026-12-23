import { useState } from 'react'
import { useT } from '../lib/i18n'
import { play } from '../lib/sound'
import { sample, shuffle, type Age } from '../lib/util'
import { WORDS } from '../data/words'
import { ITEMS, ITEM_IDS, Item } from '../art/items'
import { Avatar } from '../art/animals'
import { starPath } from '../art/scene'
import { useAlive } from './match'
import { starsFor, type GameProps } from './types'

const PAIRS = [4, 6, 8]
const deck = (kurdish: boolean, age: Age) => {
  const ids = kurdish ? sample([...ITEM_IDS, 'av:kew', 'av:goat'], PAIRS[age]) : sample(WORDS, PAIRS[age]).map((w) => w.e)
  return shuffle(ids.flatMap((id, k) => [{ id, k }, { id, k }]))
}

function Board({ age, finish, kurdish }: GameProps & { kurdish: boolean }) {
  const { t, n } = useT()
  const alive = useAlive()
  const [cards] = useState(() => deck(kurdish, age))
  const [up, setUp] = useState<number[]>([])
  const [found, setFound] = useState<number[]>([])
  const [tries, setTries] = useState(0)
  const lastFound = found.length ? cards.find((c) => c.k === found[found.length - 1])!.id : null

  const flip = (i: number) => {
    if (up.length === 2 || up.includes(i) || found.includes(cards[i].k)) return
    play('tap')
    const now = [...up, i]
    setUp(now)
    if (now.length < 2) return
    const c = tries + 1
    setTries(c)
    if (cards[now[0]].k === cards[i].k) {
      const f = [...found, cards[i].k]
      setTimeout(() => {
        if (!alive.current) return
        play('good'); setFound(f); setUp([])
        if (f.length === cards.length / 2) setTimeout(() => alive.current && finish(starsFor(c - f.length, Math.ceil(f.length * 0.8), f.length * 2)), kurdish ? 1800 : 800)
      }, 450)
    } else setTimeout(() => alive.current && setUp([]), 1050)
  }
  const face = (id: string) => kurdish ? (id.startsWith('av:') ? <Avatar id={id.slice(3)} size={70} /> : <Item id={id} />) : <span className="text-4xl sm:text-5xl">{id}</span>
  return (
    <div className="mx-auto max-w-xl">
      <p className="mb-3 text-center font-kufi font-bold">{t(['هەوڵ', 'المحاولات', 'Tries'])}: {n(tries)}</p>
      <div className={`grid gap-2.5 sm:gap-3 ${age === 1 ? 'grid-cols-3 sm:grid-cols-4' : 'grid-cols-4'} ${age === 0 ? 'max-[430px]:grid-cols-2' : ''}`}>
        {cards.map((c, i) => {
          const on = up.includes(i) || found.includes(c.k)
          return (
            <button key={i} data-card={c.k} onClick={() => flip(i)} aria-label={on ? (kurdish && ITEMS[c.id] ? t(ITEMS[c.id].name) : c.id.replace('av:', '')) : `${t(['کارت', 'بطاقة', 'Card'])} ${n(i + 1)}`} className={`${age === 0 ? 'aspect-[4/3] sm:aspect-square' : 'aspect-square'} [perspective:600px]`}>
              <span className={`flip relative block size-full ${on ? 'on' : ''}`}>
                <span className="absolute inset-0 grid place-items-center rounded-2xl bg-[#0369a1]"><svg viewBox="0 0 60 60" className="w-3/5"><path d={starPath(30, 30, 27)} fill="#7dd3fc" /><path d={starPath(30, 30, 14)} fill="#facc15" /></svg></span>
                <span className={`back absolute inset-0 grid place-items-center overflow-hidden rounded-2xl p-1.5 ring-4 ring-inset ${found.includes(c.k) ? 'bg-green-100 ring-green-600' : 'bg-white ring-line'}`}>{face(c.id)}</span>
              </span>
            </button>
          )
        })}
      </div>
      {kurdish && <div aria-live="polite" className="mt-4 min-h-20 text-center">{lastFound && ITEMS[lastFound] && <><b className="font-kufi text-lg">{t(ITEMS[lastFound].name)}</b><p>{t(ITEMS[lastFound].fact)}</p></>}</div>}
    </div>
  )
}
export const Memory = (p: GameProps) => <Board {...p} kurdish={false} />
export const KurdishMemory = (p: GameProps) => <Board {...p} kurdish />
