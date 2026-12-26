import { useCallback, useEffect, useRef, useState, type CSSProperties, type PointerEvent } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { catById, type CatId } from '../data/games'
import { useT, type Tri } from '../lib/i18n'
import { play } from '../lib/sound'
import { pic } from '../art/pic'

type Box = [left: number, top: number, right: number, bottom: number]
/** The size of every village picture. All four share one geometry, so one list of places serves them all. */
const W = 2576, H = 1104
/** One building, in pixels of the picture: the area to touch, and the Kurdish name board that is painted in the picture. */
const PLACES: { id: CatId; name: Tri; z: number; at: Box; board: Box }[] = [
  { id: 'faith', name: ['فێربوونی ئیسلامی', 'أتعلّم ديني', 'Learning Islam'], z: 3, at: [1098, 135, 1478, 587], board: [1082, 512, 1494, 587] },
  { id: 'kurdish', name: ['کوردەواری', 'ألعاب كردية', 'Kurdish'], z: 4, at: [625, 715, 1035, 1060], board: [719, 987, 949, 1060] },
  { id: 'brain', name: ['ژیری', 'الذكاء', 'Thinking'], z: 2, at: [1615, 240, 1870, 535], board: [1677, 462, 1811, 535] },
  { id: 'language', name: ['زمانی کوردی', 'اللغة الكردية', 'Language'], z: 5, at: [1288, 600, 1546, 862], board: [1287, 791, 1546, 862] },
  { id: 'math', name: ['بیرکاری', 'الحساب', 'Math'], z: 5, at: [1055, 600, 1288, 862], board: [1064, 791, 1237, 862] },
  { id: 'knowledge', name: ['زانیاری', 'المعلومات', 'Knowledge'], z: 2, at: [655, 238, 1000, 537], board: [752, 462, 917, 537] },
  { id: 'art', name: ['داهێنان', 'الإبداع', 'Creativity'], z: 4, at: [1535, 715, 1945, 1060], board: [1635, 987, 1818, 1060] },
]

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
  }, [look])

  const step = (way: 1 | -1) => { play('tap'); const b = box.current!; b.scrollBy({ left: way * b.clientWidth * 0.7, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }) }
  // Fingers slide it by themselves. A mouse needs help.
  const down = (e: PointerEvent) => { drag.current = e.pointerType === 'mouse' && e.button === 0 ? { x: e.clientX, from: box.current!.scrollLeft, moved: false } : null }
  const move = (e: PointerEvent) => { const d = drag.current; if (!d || !e.buttons) return; if (Math.abs(e.clientX - d.x) > 6) d.moved = true; if (d.moved) box.current!.scrollLeft = d.from - (e.clientX - d.x) }

  return (
    <nav className={`village -mx-4 sm:mx-0 ${lang === 'ckb' ? 'boards' : ''}`} dir="ltr" aria-label={t(['گوندی یارییەکان', 'قرية الألعاب', 'The village of games'])} style={{ '--wide': W / H } as CSSProperties}>
      <div ref={box} className="village-slide" onScroll={look} onPointerDown={down} onPointerMove={move} onClickCapture={(e) => { if (drag.current?.moved) { e.preventDefault(); e.stopPropagation() } drag.current = null }}>
        <div className={`village-land ${peek ? 'peek' : ''}`}>
          <img src={pic(`village-${theme}`) ?? pic('village-spring')} alt="" draggable={false} />
          {PLACES.map((x) => {
            const [a, b, c, d] = x.at, [l, u, r, v] = x.board, w = (c - a) / 100, h = (d - b) / 100
            const sign: CSSProperties = { left: `${((l + r) / 2 - a) / w}%`, top: `${((u + v) / 2 - b) / h}%`, minWidth: `${(r - l) / w}%`, height: `${(v - u) / h}%` }
            return (
              <a key={x.id} href={`#/cat/${x.id}`} data-place={x.id} draggable={false} className={x.id === 'faith' ? 'main' : ''} aria-label={t(catById(x.id).name)} onClick={() => play('tap')} style={{ left: `${(a / W) * 100}%`, top: `${(b / H) * 100}%`, width: `${((c - a) / W) * 100}%`, height: `${((d - b) / H) * 100}%`, zIndex: x.z }}>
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
