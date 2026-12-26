import { useCallback, useEffect, useRef, useState, type CSSProperties, type PointerEvent } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { catById, type CatId } from '../data/games'
import { useT, type Tri } from '../lib/i18n'
import { play } from '../lib/sound'
import { pic } from '../art/pic'

type Box = [left: number, top: number, right: number, bottom: number]
type Dot = [x: number, y: number]
/**
 * One building, in percent of the picture. at and sign: the area to touch and the middle of its name board, for the
 * modelled scenes. painted and board: the same for the painted spring picture, which has Kurdish name boards in it.
 */
interface Place { id: CatId; name: Tri; z: number; at: Box; sign: Dot; painted: Box; board: Box }
const PLACES: Place[] = [
  { id: 'faith', name: ['فێربوونی ئیسلامی', 'أتعلّم ديني', 'Learning Islam'], z: 3, at: [34, 3, 66, 63], sign: [50, 61.5], painted: [36.5, 12, 64.5, 53], board: [36, 46.1, 64.1, 53.2] },
  { id: 'kurdish', name: ['کوردەواری', 'ألعاب كردية', 'Kurdish'], z: 4, at: [2, 53, 30, 93], sign: [16, 91.5], painted: [5, 64.5, 33, 96], board: [11.2, 89.4, 27, 96.1] },
  { id: 'brain', name: ['ژیری', 'الذكاء', 'Thinking'], z: 2, at: [69, 14, 92, 51], sign: [78.5, 50.5], painted: [72, 21, 90, 48.5], board: [76.4, 41.8, 85.6, 48.5] },
  { id: 'language', name: ['زمانی کوردی', 'اللغة الكردية', 'Language'], z: 5, at: [50, 63, 69, 92], sign: [59.5, 90.5], painted: [50, 54, 67.7, 78.3], board: [49.8, 71.6, 67.7, 78.4] },
  { id: 'math', name: ['بیرکاری', 'الحساب', 'Math'], z: 5, at: [31, 63, 50, 92], sign: [40.5, 90.5], painted: [34, 54, 50, 78.3], board: [34.8, 71.6, 46.6, 78.3] },
  { id: 'knowledge', name: ['زانیاری', 'المعلومات', 'Knowledge'], z: 2, at: [3, 14, 34, 55], sign: [12.5, 50.5], painted: [7, 21, 31, 48.6], board: [13.4, 41.7, 25, 48.6] },
  { id: 'art', name: ['داهێنان', 'الإبداع', 'Creativity'], z: 4, at: [71, 54, 97, 93], sign: [83, 91.5], painted: [66.5, 64.5, 95, 96], board: [73.5, 89.3, 86.2, 96.1] },
]
/** Width divided by height of each picture. The village is as tall as the screen allows and as wide as this makes it. */
const WIDE = { painted: 2304 / 1728, modelled: 1920 / 1210 }

/** Where the child last stood, 0 to 1, so that coming back from a section does not start over. Kept while the app is open. */
let stood = 0.5
let shown = false

/** The seven sections as a Kurdish village that slides sideways under a finger. The picture follows the chosen scene. */
export function Village({ theme }: { theme: string }) {
  const { t, lang } = useT()
  const box = useRef<HTMLDivElement>(null)
  const drag = useRef<{ x: number; from: number; moved: boolean } | null>(null)
  const [edge, setEdge] = useState({ left: false, right: false })
  const [peek, setPeek] = useState(false)
  const own = theme !== 'spring' && !!pic(`village-${theme}`)

  const look = useCallback(() => {
    const b = box.current; if (!b) return
    const room = b.scrollWidth - b.clientWidth
    if (room > 4) stood = b.scrollLeft / room
    setEdge({ left: room > 4 && b.scrollLeft > 6, right: room > 4 && b.scrollLeft < room - 6 })
  }, [])
  useEffect(() => {
    const b = box.current!
    const place = () => { const at = stood; b.scrollLeft = at * (b.scrollWidth - b.clientWidth); look(); stood = at }
    place()
    const size = new ResizeObserver(place); size.observe(b)
    // The first time it comes into view it leans to one side and back, to show that it slides.
    const seen = new IntersectionObserver(([e]) => { if (e.isIntersecting && !shown && b.scrollWidth > b.clientWidth + 4) { shown = true; setPeek(true) } }, { threshold: 0.5 }); seen.observe(b)
    return () => { size.disconnect(); seen.disconnect() }
  }, [look, own])

  const step = (way: 1 | -1) => { play('tap'); const b = box.current!; b.scrollBy({ left: way * b.clientWidth * 0.7, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }) }
  // Fingers slide it by themselves. A mouse needs help.
  const down = (e: PointerEvent) => { drag.current = e.pointerType === 'mouse' && e.button === 0 ? { x: e.clientX, from: box.current!.scrollLeft, moved: false } : null }
  const move = (e: PointerEvent) => { const d = drag.current; if (!d || !e.buttons) return; if (Math.abs(e.clientX - d.x) > 6) d.moved = true; if (d.moved) box.current!.scrollLeft = d.from - (e.clientX - d.x) }

  return (
    <nav className={`village -mx-4 sm:mx-0 ${own ? '' : `painted ${lang === 'ckb' ? 'boards' : ''}`}`} dir="ltr" aria-label={t(['گوندی یارییەکان', 'قرية الألعاب', 'The village of games'])} style={{ '--wide': own ? WIDE.modelled : WIDE.painted } as CSSProperties}>
      <div ref={box} className="village-slide" onScroll={look} onPointerDown={down} onPointerMove={move} onClickCapture={(e) => { if (drag.current?.moved) { e.preventDefault(); e.stopPropagation() } drag.current = null }}>
        <div className={`village-land ${peek ? 'peek' : ''}`}>
          <img src={pic(`village-${own ? theme : 'spring'}`)} alt="" draggable={false} />
          {PLACES.map((x) => {
            const [a, b, c, d] = own ? x.at : x.painted
            const [sx, sy] = own ? x.sign : [(x.board[0] + x.board[2]) / 2, (x.board[1] + x.board[3]) / 2]
            const sign: CSSProperties = { left: `${((sx - a) / (c - a)) * 100}%`, top: `${((sy - b) / (d - b)) * 100}%` }
            if (!own) { sign.minWidth = `${((x.board[2] - x.board[0]) / (c - a)) * 100}%`; sign.height = `${((x.board[3] - x.board[1]) / (d - b)) * 100}%` }
            return (
              <a key={x.id} href={`#/cat/${x.id}`} data-place={x.id} draggable={false} className={x.id === 'faith' ? 'main' : ''} aria-label={t(catById(x.id).name)} onClick={() => play('tap')} style={{ left: `${a}%`, top: `${b}%`, width: `${c - a}%`, height: `${d - b}%`, zIndex: x.z }}>
                <span dir="auto" className="font-kufi font-extrabold" style={sign}>{t(x.name)}</span>
              </a>
            )
          })}
        </div>
      </div>
      {edge.left && <button data-slide="left" className="village-go left-3" aria-label={t(['بڕۆ بۆ چەپ', 'إلى اليسار', 'Go left'])} onClick={() => step(-1)}><ChevronLeft size={30} strokeWidth={3} /></button>}
      {edge.right && <button data-slide="right" className="village-go right-3" aria-label={t(['بڕۆ بۆ ڕاست', 'إلى اليمين', 'Go right'])} onClick={() => step(1)}><ChevronRight size={30} strokeWidth={3} /></button>}
    </nav>
  )
}
