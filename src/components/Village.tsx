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
/** The spring picture was painted with Kurdish name boards in it. Here: the area to touch, then the painted board. */
type Painted = Pick<Place, 'z' | 'p' | 'l'> & { ps: Box; ls: Box }
const PAINTED: Record<CatId, Painted> = {
  faith: { z: 3, p: [25, 20, 76, 56], ps: [24, 50.7, 76, 56.7], l: [36.5, 12, 64.5, 53], ls: [36, 46.1, 64.1, 53.2] },
  kurdish: { z: 4, p: [2, 74.5, 44, 99.5], ps: [7.9, 94.1, 35.1, 99.5], l: [5, 64.5, 33, 96], ls: [11.2, 89.4, 27, 96.1] },
  brain: { z: 2, p: [64, 15.5, 94, 38], ps: [77.4, 32.6, 92.9, 38], l: [72, 21, 90, 48.5], ls: [76.4, 41.8, 85.6, 48.5] },
  language: { z: 5, p: [50, 57, 82, 76.5], ps: [50.4, 71, 81.6, 76.5], l: [50, 54, 67.7, 78.3], ls: [49.8, 71.6, 67.7, 78.4] },
  math: { z: 5, p: [21, 57, 50, 76.5], ps: [23.7, 71, 44.2, 76.5], l: [34, 54, 50, 78.3], ls: [34.8, 71.6, 46.6, 78.3] },
  knowledge: { z: 2, p: [4, 16, 39, 38], ps: [4.1, 32.5, 23.9, 38], l: [7, 21, 31, 48.6], ls: [13.4, 41.7, 25, 48.6] },
  art: { z: 4, p: [58, 76.7, 98, 99.5], ps: [66.5, 94.1, 88.3, 99.5], l: [66.5, 64.5, 95, 96], ls: [73.5, 89.3, 86.2, 96.1] },
}
const mid = ([a, b, c, d]: Box): Dot => [(a + c) / 2, (b + d) / 2]
const vars = (k: string, [a, b, c, d]: Box, [x, y]: Dot, sign?: Box) => ({
  [`--${k}x`]: `${a}%`, [`--${k}y`]: `${b}%`, [`--${k}w`]: `${c - a}%`, [`--${k}h`]: `${d - b}%`,
  [`--${k}tx`]: `${((x - a) / (c - a)) * 100}%`, [`--${k}ty`]: `${((y - b) / (d - b)) * 100}%`,
  ...(sign && { [`--${k}sw`]: `${((sign[2] - sign[0]) / (c - a)) * 100}%`, [`--${k}sh`]: `${((sign[3] - sign[1]) / (d - b)) * 100}%` }),
})

/** The seven sections as a Kurdish village. The picture follows the scene the child has chosen. */
export function Village({ theme }: { theme: string }) {
  const { t, lang } = useT()
  const own = theme !== 'spring' && !!pic(`village-p-${theme}`)
  const src = (way: 'p' | 'l') => pic(`village-${way}-${own ? theme : 'spring'}`)
  return (
    <nav className={`village -mx-4 sm:mx-0 ${own ? '' : `painted ${lang === 'ckb' ? 'boards' : ''}`}`} dir="ltr" aria-label={t(['گوندی یارییەکان', 'قرية الألعاب', 'The village of games'])}>
      <picture><source media="(min-width: 40rem)" srcSet={src('l')} /><img src={src('p')} alt="" draggable={false} /></picture>
      {PLACES.map((x) => {
        const q = PAINTED[x.id]
        const style = own ? { ...vars('p', x.p, x.pt), ...vars('l', x.l, x.lt), zIndex: x.z } : { ...vars('p', q.p, mid(q.ps), q.ps), ...vars('l', q.l, mid(q.ls), q.ls), zIndex: q.z }
        return (
          <a key={x.id} href={`#/cat/${x.id}`} data-place={x.id} className={x.id === 'faith' ? 'main' : ''} aria-label={t(catById(x.id).name)} onClick={() => play('tap')} style={style as CSSProperties}>
            <span dir="auto" className="font-kufi font-extrabold">{t(x.name)}</span>
          </a>
        )
      })}
    </nav>
  )
}
