import type { CSSProperties } from 'react'
import { catById, type CatId } from '../data/games'
import { useT, type Tri } from '../lib/i18n'
import { play } from '../lib/sound'
import { pic } from '../art/pic'

type Box = [left: number, top: number, right: number, bottom: number]
type Dot = [x: number, y: number]
/** One building: the area to touch and the middle of its name board, in percent of the picture. First upright, then wide. */
interface Place { id: CatId; name: Tri; z: number; p: Box; pt: Dot; l: Box; lt: Dot }
const PLACES: Place[] = [
  { id: 'faith', name: ['فێربوونی ئیسلامی', 'أتعلّم ديني', 'Learning Islam'], z: 3, p: [25, 19, 75, 55], pt: [50, 54.2], l: [34, 3, 66, 63], lt: [50, 61.5] },
  { id: 'kurdish', name: ['کوردەواری', 'ألعاب كردية', 'Kurdish'], z: 4, p: [0, 72, 46, 99], pt: [21.5, 95.8], l: [2, 53, 30, 93], lt: [16, 91.5] },
  { id: 'brain', name: ['ژیری', 'الذكاء', 'Thinking'], z: 2, p: [66, 17, 98, 38], pt: [85, 36.4], l: [69, 14, 92, 51], lt: [78.5, 50.5] },
  { id: 'language', name: ['زمانی کوردی', 'اللغة الكردية', 'Language'], z: 4, p: [50, 56, 82, 75], pt: [66, 73.6], l: [50, 63, 69, 92], lt: [59.5, 90.5] },
  { id: 'math', name: ['بیرکاری', 'الحساب', 'Math'], z: 4, p: [18, 56, 50, 75], pt: [34, 73.6], l: [31, 63, 50, 92], lt: [40.5, 90.5] },
  { id: 'knowledge', name: ['زانیاری', 'المعلومات', 'Knowledge'], z: 2, p: [2, 16, 38, 38], pt: [14, 36.4], l: [3, 14, 34, 55], lt: [12.5, 50.5] },
  { id: 'art', name: ['داهێنان', 'الإبداع', 'Creativity'], z: 4, p: [56, 74, 100, 99], pt: [77.5, 95.8], l: [71, 54, 97, 93], lt: [83, 91.5] },
]
const vars = (k: string, [a, b, c, d]: Box, [x, y]: Dot) => ({
  [`--${k}x`]: `${a}%`, [`--${k}y`]: `${b}%`, [`--${k}w`]: `${c - a}%`, [`--${k}h`]: `${d - b}%`,
  [`--${k}tx`]: `${((x - a) / (c - a)) * 100}%`, [`--${k}ty`]: `${((y - b) / (d - b)) * 100}%`,
})

/** The seven sections as a Kurdish village. The picture follows the scene the child has chosen. */
export function Village({ theme }: { theme: string }) {
  const { t } = useT()
  const src = (way: 'p' | 'l') => pic(`village-${way}-${theme}`) ?? pic(`village-${way}-spring`)
  return (
    <nav className="village -mx-4 sm:mx-0" dir="ltr" aria-label={t(['گوندی یارییەکان', 'قرية الألعاب', 'The village of games'])}>
      <picture><source media="(min-width: 40rem)" srcSet={src('l')} /><img src={src('p')} alt="" draggable={false} /></picture>
      {PLACES.map((x) => (
        <a key={x.id} href={`#/cat/${x.id}`} data-place={x.id} className={x.id === 'faith' ? 'main' : ''} aria-label={t(catById(x.id).name)} onClick={() => play('tap')} style={{ ...vars('p', x.p, x.pt), ...vars('l', x.l, x.lt), zIndex: x.z } as CSSProperties}>
          <span dir="auto" className="font-kufi font-extrabold">{t(x.name)}</span>
        </a>
      ))}
    </nav>
  )
}
