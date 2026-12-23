import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from 'react'
import { Download, Eraser, Trash2, Undo2 } from 'lucide-react'
import { UI, useT, type Tri } from '../lib/i18n'
import { play } from '../lib/sound'
import { choose, range, sample } from '../lib/util'
import { starPath } from '../art/scene'
import { useAlive } from './match'
import { starsFor, type GameProps } from './types'

const PALETTE: [string, Tri][] = [['#dc2626', ['سوور', 'أحمر', 'Red']], ['#f97316', ['پرتەقاڵی', 'برتقالي', 'Orange']], ['#facc15', ['زەرد', 'أصفر', 'Yellow']], ['#16a34a', ['سەوز', 'أخضر', 'Green']], ['#38bdf8', ['شینی کاڵ', 'أزرق فاتح', 'Light blue']], ['#1d4ed8', ['شین', 'أزرق', 'Blue']], ['#7c3aed', ['مۆر', 'بنفسجي', 'Purple']], ['#f472b6', ['پەمەیی', 'وردي', 'Pink']], ['#8a5a30', ['قاوەیی', 'بني', 'Brown']], ['#26302c', ['ڕەش', 'أسود', 'Black']]]

const Paints = ({ value, onChange, count = 10 }: { value: string; onChange: (c: string) => void; count?: number }) => {
  const { t } = useT()
  return <div role="radiogroup" className="mx-auto mt-4 grid max-w-md grid-cols-5 justify-items-center gap-2.5">{PALETTE.slice(0, count).map(([c, name]) => <button key={c} role="radio" aria-checked={value === c} aria-label={t(name)} data-paint={c} onClick={() => { play('tap'); onChange(c) }} className="size-14 rounded-2xl transition-transform" style={{ background: c, boxShadow: value === c ? '0 0 0 4px #fffdf5, 0 0 0 8px #14352a' : 'inset 0 -5px 0 #0003' }} />)}</div>
}

const download = (canvas: HTMLCanvasElement, name: string) => canvas.toBlob((b) => {
  if (!b) return
  const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(b), download: `${name}.png` })
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 5000)
})
function saveSvg(svg: SVGSVGElement, name: string) {
  const copy = svg.cloneNode(true) as SVGSVGElement
  const { width, height } = svg.viewBox.baseVal
  copy.setAttribute('width', String(width * 5)); copy.setAttribute('height', String(height * 5))
  copy.setAttribute('xmlns', 'http://www.w3.org/2000/svg')
  const img = new Image()
  img.onload = () => {
    const c = Object.assign(document.createElement('canvas'), { width: width * 5, height: height * 5 })
    c.getContext('2d')!.drawImage(img, 0, 0)
    download(c, name)
  }
  img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(copy))
}
const Finish = ({ onSave, onDone, ready, extra }: { onSave: () => void; onDone: () => void; ready: boolean; extra?: ReactNode }) => {
  const { t } = useT()
  return <div className="mx-auto mt-5 flex max-w-md flex-wrap justify-center gap-3">{extra}<button className="btn btn-plain btn-sm" onClick={onSave}><Download size={20} />{t(['هەڵگرتن', 'حفظ', 'Save'])}</button><button className="btn btn-sm flex-1" data-done disabled={!ready} onClick={onDone}>{t(UI.done)}</button></div>
}

/* ---------- coloring book ---------- */
interface Page { name: Tri; areas: string[]; lines?: string }
const circle = (x: number, y: number, r: number) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${r * 2} 0a${r} ${r} 0 1 0 ${-r * 2} 0Z`
const PAGES: Page[] = [
  {
    name: ['کەو', 'الحجل', 'Partridge'],
    areas: ['M4 4h192v156H4Z', 'M4 160h192v36H4Z', starPath(164, 38, 22), 'M66 150l-6 26h14l4-24ZM112 150l6 26h-14l-4-24Z', 'M140 112c26-4 40 8 46 24-20 6-38 2-50-6Z', 'M90 64c44 0 62 28 62 56 0 26-26 40-62 40s-62-14-62-40c0-28 18-56 62-56Z', 'M46 116c12-10 76-10 88 0 2 28-14 42-44 42s-46-14-44-42Z', 'M118 96c22 0 34 14 32 34-18 2-34-10-32-34Z', circle(90, 56, 34), 'M62 54c2 28 14 36 28 36s26-8 28-36c-8 14-48 14-56 0Z', 'M80 64h20l-10 16Z', 'M56 46c0-24 16-34 34-34s34 10 34 34c-18-8-50-8-68 0Z'],
    lines: 'M76 54v1M104 54v1M66 18l16 22M82 12l14 28M100 12l14 26M114 18l-18 22M98 12 82 40M80 14 64 40',
  },
  {
    name: ['بەڕە', 'البساط', 'Kilim'],
    areas: ['M30 14h140v172H30Z', 'M44 28h112v144H44Z', 'M100 34l46 66-46 66-46-66Z', 'M100 58l30 42-30 42-30-42Z', 'M100 80l14 20-14 20-14-20Z', 'M44 28h34L44 76ZM156 28h-34l34 48Z', 'M44 172h34l-34-48ZM156 172h-34l34-48Z', 'M30 14h14v14H30ZM156 14h14v14h-14ZM30 172h14v14H30ZM156 172h14v14h-14Z', circle(54, 100, 7) + circle(146, 100, 7)],
    lines: 'M36 14V4M52 14V4M68 14V4M84 14V4M100 14V4M116 14V4M132 14V4M148 14V4M164 14V4M36 186v10M52 186v10M68 186v10M84 186v10M100 186v10M116 186v10M132 186v10M148 186v10M164 186v10',
  },
  {
    name: ['قەڵای هەولێر', 'قلعة أربيل', 'Erbil Citadel'],
    areas: ['M4 4h192v170H4Z', starPath(158, 40, 24), 'M20 40h12V30h26v10h14v14H20Z', 'M4 174h192v22H4Z', 'M12 176l24-64h128l24 64Z', 'M34 112V80h16V68h20v12h12V54h36v26h12V68h20v12h16v32Z', 'M84 112V88a16 16 0 0 1 32 0v24Z', 'M52 104V92a5 5 0 0 1 10 0v12ZM138 104V92a5 5 0 0 1 10 0v12Z', 'M100 54V28l22 8-22 8Z', 'M30 130h140l4 14H26Z'],
    lines: 'M20 160h160M50 112v64M150 112v64M100 144v32',
  },
  {
    name: ['بزنە کێوی', 'الماعز الجبلي', 'Wild goat'],
    areas: ['M4 4h192v150H4Z', 'M4 154V120h20v-16h20V88h20v66ZM196 154v-46h-18V92h-18V76h-18v78Z', 'M4 154h192v42H4Z', circle(40, 38, 18), 'M64 134h13v40H64ZM118 134h13v40h-13Z', 'M54 100c20-14 60-14 84 0 6 24-4 42-14 44H66c-14-6-18-26-12-44Z', 'M116 104c0-22 8-36 26-40 14 0 24 12 32 24-6 10-20 12-28 12-6 12-16 14-30 4Z', 'M142 66c-4-30-26-42-46-34 22 2 30 16 34 40ZM156 66c4-26-10-44-30-46 14 10 18 24 18 44Z', 'M150 100c4 8 4 16 0 24-6-6-8-14-8-22Z', 'M54 104c-10-4-18-2-22 6 8 4 16 4 22 0Z'],
    lines: 'M150 80v1M164 92l6-2M104 36l4 8M114 40l2 8',
  },
  {
    name: ['نەورۆز', 'نوروز', 'Newroz'],
    areas: ['M4 4h192v148H4Z', 'M4 152h192v44H4Z', 'M20 152V120h16v-16h16V88h16V72h18V58h28v14h18v16h16v16h16v16h16v32Z', 'M100 78c8 18 30 30 28 54-2 18-14 28-28 28s-26-10-28-28c0-14 10-20 12-30 6 4 8 8 8 12 6-10 10-22 8-36Z', 'M100 112c6 10 14 14 12 28-1 8-6 12-12 12s-12-4-12-12c0-10 8-14 12-28Z', 'M66 160l72 12-2 10-72-12ZM134 160l-72 12 2 10 72-12Z', starPath(36, 36, 16), starPath(164, 36, 16), starPath(100, 28, 11), circle(30, 176, 9) + circle(170, 176, 9)],
  },
]
export function Coloring({ finish }: GameProps) {
  const { t } = useT()
  const svg = useRef<SVGSVGElement>(null)
  const [page, setPage] = useState(0)
  const [color, setColor] = useState(PALETTE[0][0])
  const [fills, setFills] = useState<Record<number, Record<number, string>>>({})
  const mine = fills[page] ?? {}
  const pic = PAGES[page]
  return (
    <div>
      <div className="mb-3 flex justify-center gap-2 overflow-x-auto p-1">{PAGES.map((x, i) => <button key={i} aria-label={t(x.name)} aria-pressed={i === page} onClick={() => { play('tap'); setPage(i) }} className={`size-14 shrink-0 rounded-xl bg-white ${i === page ? 'ring-4 ring-ink' : 'ring-2 ring-line'}`}><svg viewBox="0 0 200 200">{x.areas.map((d, k) => <path key={k} d={d} fill={fills[i]?.[k] ?? '#fff'} stroke="#26302c" strokeWidth="5" />)}</svg></button>)}</div>
      <svg ref={svg} viewBox="0 0 200 200" data-coloring className="mx-auto block w-full max-w-[min(28rem,calc(100dvh-400px))] min-w-[270px] rounded-3xl bg-white">
        {pic.areas.map((d, i) => <path key={i} data-area={i} d={d} fill={mine[i] ?? '#fff'} stroke="#26302c" strokeWidth="2.6" strokeLinejoin="round" style={{ cursor: 'pointer' }} onClick={() => { play('move'); setFills({ ...fills, [page]: { ...mine, [i]: color } }) }} />)}
        {pic.lines && <path d={pic.lines} fill="none" stroke="#26302c" strokeWidth="3.4" strokeLinecap="round" style={{ pointerEvents: 'none' }} />}
      </svg>
      <Paints value={color} onChange={setColor} />
      <Finish ready={Object.keys(mine).length >= 5} onSave={() => saveSvg(svg.current!, 'kurdkids')} onDone={() => finish(3)} />
    </div>
  )
}

/* ---------- free drawing ---------- */
interface Stroke { c: string; w: number; p: [number, number][] }
const DW = 720, DH = 720
export function Draw({ finish }: GameProps) {
  const { t } = useT()
  const ref = useRef<HTMLCanvasElement>(null)
  const [strokes, setStrokes] = useState<Stroke[]>([])
  const [color, setColor] = useState(PALETTE[5][0])
  const [width, setWidth] = useState(16)
  const now = useRef<Stroke | null>(null)
  const paint = (list: Stroke[]) => {
    const c = ref.current!.getContext('2d')!
    c.fillStyle = '#fff'; c.fillRect(0, 0, DW, DH); c.lineCap = c.lineJoin = 'round'
    for (const s of list) {
      c.strokeStyle = s.c; c.lineWidth = s.w; c.beginPath(); c.moveTo(...s.p[0])
      s.p.forEach(([x, y]) => c.lineTo(x + 0.01, y)); c.stroke()
    }
  }
  useEffect(() => paint(strokes), [strokes])
  const at = (e: PointerEvent): [number, number] => { const r = ref.current!.getBoundingClientRect(); return [((e.clientX - r.left) / r.width) * DW, ((e.clientY - r.top) / r.height) * DH] }
  const end = () => { if (now.current) { const s = now.current; now.current = null; setStrokes((l) => [...l, s]) } }
  const rubber = color === '#ffffff'
  return (
    <div>
      <canvas ref={ref} data-draw width={DW} height={DH} aria-label={t(['پەڕەی وێنەکێشان', 'ورقة الرسم', 'Drawing paper'])} className="mx-auto block w-full max-w-[min(32rem,calc(100dvh-420px))] min-w-[280px] touch-none rounded-3xl ring-4 ring-line"
        onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); now.current = { c: color, w: rubber ? 60 : width, p: [at(e)] }; paint([...strokes, now.current]) }}
        onPointerMove={(e) => { if (now.current) { now.current.p.push(at(e)); paint([...strokes, now.current]) } }} onPointerUp={end} onPointerCancel={end} />
      <Paints value={color} onChange={setColor} />
      <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
        {[8, 16, 34].map((w) => <button key={w} aria-label={`${w}`} aria-pressed={width === w} onClick={() => setWidth(w)} className={`grid size-12 place-items-center rounded-xl bg-white ${width === w ? 'ring-4 ring-ink' : 'ring-2 ring-line'}`}><i className="rounded-full bg-ink" style={{ width: w * 0.8, height: w * 0.8 }} /></button>)}
        <button className={`icon-btn bg-white ${rubber ? 'ring-4 ring-ink' : 'ring-2 ring-line'}`} aria-label={t(['سڕینەوە', 'ممحاة', 'Eraser'])} onClick={() => setColor('#ffffff')}><Eraser /></button>
        <button className="icon-btn bg-white ring-2 ring-line" aria-label={t(UI.undo)} disabled={!strokes.length} onClick={() => setStrokes(strokes.slice(0, -1))}><Undo2 /></button>
        <button className="icon-btn bg-white ring-2 ring-line" aria-label={t(['پەڕەی نوێ', 'ورقة جديدة', 'New page'])} onClick={() => setStrokes([])}><Trash2 /></button>
      </div>
      <Finish ready={strokes.length > 2} onSave={() => download(ref.current!, 'kurdkids')} onDone={() => finish(3)} />
    </div>
  )
}

/* ---------- mirror ---------- */
/** Left halves, read right to centre; digits pick a color. */
const HALVES: Record<number, string[][]> = {
  0: [['011', '111', '121', '011', '001', '001'], ['001', '011', '111', '122', '122', '122'], ['100', '110', '111', '112', '110', '100']],
  1: [['0011', '0111', '1122', '1221', '1221', '1122', '0111', '0011'], ['1000', '1100', '1112', '1122', '1122', '1112', '1100', '1000'], ['0001', '0011', '0111', '1111', '2323', '2222', '2233', '2233']],
  2: [['00011', '00111', '01122', '11223', '12233', '12233', '11223', '01122', '00111', '00011'], ['10001', '11011', '01112', '11122', '01233', '01233', '11122', '01112', '11011', '10001'], ['00001', '00011', '00133', '01333', '12222', '12323', '12222', '12244', '12244', '11111']],
}
export function Mirror({ age, finish }: GameProps) {
  const { t } = useT()
  const alive = useAlive()
  const [half] = useState(() => choose(HALVES[age]))
  const [paints] = useState(() => { const used = new Set(half.join('').replace(/0/g, '')); const c = sample(PALETTE.slice(0, 8), 4); return Object.fromEntries([...used].sort().map((d, i) => [d, c[i]])) as Record<string, [string, Tri]> })
  const w = half[0].length
  const goal = half.map((r) => [...r].reverse())
  const [cells, setCells] = useState(() => half.map(() => Array<string>(w).fill('0')))
  const [pen, setPen] = useState(Object.keys(paints)[0])
  const [miss, setMiss] = useState(0)
  const [bad, setBad] = useState('')
  const need = goal.flat().filter((x) => x !== '0').length
  const have = cells.flat().filter((x) => x !== '0').length
  const tap = (r: number, c: number) => {
    if (cells[r][c] !== '0' || have === need) return
    if (goal[r][c] !== pen) { play('bad'); setMiss(miss + 1); setBad(`${r},${c}`); setTimeout(() => alive.current && setBad(''), 400); return }
    play('move')
    const next = cells.map((row, i) => (i === r ? row.map((x, j) => (j === c ? pen : x)) : row))
    setCells(next)
    if (have + 1 === need) setTimeout(() => alive.current && finish(starsFor(miss, 1, 5)), 1100)
  }
  const fill = (d: string) => (d === '0' ? '#fff' : paints[d][0])
  return (
    <div className="text-center">
      <div dir="ltr" className="mx-auto grid max-w-[min(26rem,calc((100dvh-330px)*.9))] min-w-[260px] gap-[3px] rounded-3xl bg-ink p-2" style={{ gridTemplateColumns: `repeat(${w},1fr) 5px repeat(${w},1fr)` }}>
        {half.map((row, r) => [
          ...[...row].map((d, c) => <span key={`l${r}${c}`} className="aspect-square rounded-md" style={{ background: fill(d) }} />),
          <span key={`m${r}`} className="bg-sun" />,
          ...cells[r].map((d, c) => <button key={`r${r}${c}`} data-goal={goal[r][c]} aria-label={`${r + 1}, ${c + 1}`} onClick={() => tap(r, c)} className="aspect-square rounded-md" style={{ background: fill(d), animation: bad === `${r},${c}` ? 'shake .3s' : undefined, boxShadow: bad === `${r},${c}` ? 'inset 0 0 0 4px #dc2626' : undefined }} />),
        ])}
      </div>
      <div className="mt-5 flex justify-center gap-3">{Object.entries(paints).map(([d, [c, name]]) => <button key={d} data-pen={d} aria-label={t(name)} aria-pressed={pen === d} onClick={() => { play('tap'); setPen(d) }} className="size-16 rounded-2xl" style={{ background: c, boxShadow: pen === d ? '0 0 0 4px #fffdf5, 0 0 0 8px #14352a' : 'inset 0 -5px 0 #0003' }} />)}</div>
    </div>
  )
}

/* ---------- kilim maker ---------- */
export function Kilim({ age, finish }: GameProps) {
  const { t } = useT()
  const svg = useRef<SVGSVGElement>(null)
  const q = [4, 6, 7][age]
  const size = q * 2
  const [ground] = useState(() => choose(['#7f1d1d', '#1e3a5f', '#14532d']))
  const [past, setPast] = useState<Record<string, string>[]>([{}])
  const [color, setColor] = useState(PALETTE[2][0])
  const cells = past[past.length - 1]
  const drag = useRef(false)
  const u = 100 / size
  const put = (x: number, y: number) => {
    const cx = Math.min(x, size - 1 - x), cy = Math.min(y, size - 1 - y)
    const key = `${cx},${cy}`
    setPast((p) => (p[p.length - 1][key] === color ? p : [...p.slice(-60), { ...p[p.length - 1], [key]: color }]))
  }
  const at = (e: PointerEvent) => { const r = svg.current!.getBoundingClientRect(); const x = Math.floor((((e.clientX - r.left) / r.width) * 112 - 6) / u), y = Math.floor((((e.clientY - r.top) / r.height) * 124 - 12) / u); if (x >= 0 && y >= 0 && x < size && y < size) put(x, y) }
  return (
    <div>
      <svg ref={svg} viewBox="0 0 112 124" data-kilim className="mx-auto block w-full max-w-[min(26rem,calc((100dvh-400px)*.9))] min-w-[260px] touch-none" onPointerDown={(e) => { drag.current = true; e.currentTarget.setPointerCapture(e.pointerId); play('move'); at(e) }} onPointerMove={(e) => { if (drag.current) at(e) }} onPointerUp={() => { drag.current = false }} onPointerCancel={() => { drag.current = false }}>
        {range(14).map((i) => <path key={i} d={`M${10 + i * 7.1} 2v7M${10 + i * 7.1} 115v7`} stroke="#d8c594" strokeWidth="1.8" strokeLinecap="round" />)}
        <rect x="2" y="8" width="108" height="108" fill="#26302c" /><rect x="4" y="10" width="104" height="104" fill="#facc15" /><rect x="6" y="12" width="100" height="100" fill={ground} />
        {range(size * size).map((i) => { const x = i % size, y = Math.floor(i / size); const c = cells[`${Math.min(x, size - 1 - x)},${Math.min(y, size - 1 - y)}`]; return <rect key={i} x={6 + x * u} y={12 + y * u} width={u + 0.05} height={u + 0.05} fill={c ?? 'transparent'} stroke={c ? 'none' : '#fff'} strokeOpacity=".28" strokeWidth=".35" /> })}
      </svg>
      <Paints value={color} onChange={setColor} />
      <Finish ready={Object.keys(cells).length >= Math.min(6, q)} onSave={() => saveSvg(svg.current!, 'kilim')} onDone={() => finish(3)}
        extra={<button className="btn btn-plain btn-sm" aria-label={t(UI.undo)} disabled={past.length < 2} onClick={() => setPast(past.slice(0, -1))}><Undo2 size={20} /></button>} />
    </div>
  )
}

/* ---------- character ---------- */
const SKIN = ['#fbd9b9', '#eebc8f', '#cf9361', '#96633d']
const HAIR = ['#2b2118', '#6b4226', '#a4622b', '#d9a441']
const CLOTH = ['#1d4f91', '#7f1d1d', '#15803d', '#6b5b3e', '#db2777', '#7c3aed']
const SASH = ['#facc15', '#dc2626', '#38bdf8', '#fffdf5']
const BACK = ['#bae6fd', '#fde68a', '#bbf7d0', '#fbcfe8']
type Look = { skin: number; hairColor: number; hair: number; head: number; outfit: number; cloth: number; sash: number; back: number; face: number }
const START: Look = { skin: 1, hairColor: 0, hair: 0, head: 0, outfit: 0, cloth: 0, sash: 0, back: 0, face: 0 }

function Person({ k }: { k: Look }) {
  const skin = SKIN[k.skin], hair = HAIR[k.hairColor], cloth = CLOTH[k.cloth], sash = SASH[k.sash], ink = '#26302c'
  return (
    <>
      <rect width="160" height="200" fill={BACK[k.back]} /><path d="M0 160V130h14v-12h14v-12h14v12h14v12h50v-10h12v-10h12v10h12v10h18v30Z" fill="#fff" opacity=".55" /><path d="M0 172h160v28H0Z" fill="#5fb878" />
      {k.hair === 1 && <path d="M44 56c0-40 72-40 72 0v52c-8 8-18 6-20 0H64c-2 6-12 8-20 0Z" fill={hair} />}
      {k.hair === 2 && <><path d="M46 60c-14 18-12 40-4 56 8-2 12-10 10-20 2-14 0-26-6-36ZM114 60c14 18 12 40 4 56-8-2-12-10-10-20-2-14 0-26 6-36Z" fill={hair} /><circle cx="44" cy="112" r="5" fill={sash} /><circle cx="116" cy="112" r="5" fill={sash} /></>}
      {k.outfit === 0 ? (
        <>{/* ranku-choghe: jacket, wide trousers, sash */}
          <path d="M50 142c-8 12-10 28-4 40h28l6-22 6 22h28c6-12 4-28-4-40Z" fill={cloth} /><path d="M46 182h26v8H46ZM88 182h26v8H88Z" fill="#fffaf0" stroke={ink} strokeWidth="1.5" />
          <path d="M56 98h48l20 14 8 34-14 4-8-18v18H50v-18l-8 18-14-4 8-34Z" fill={cloth} /><path d="M66 97 80 132 94 97Z" fill="#fffaf0" /><path d="M66 97l14 35 14-35" fill="none" stroke={ink} strokeWidth="2" opacity=".5" />
          <path d="M48 134c20 7 44 7 64 0v15c-20 7-44 7-64 0Z" fill={sash} /><path d="M50 141l7-4 7 6 8-5 8 6 8-6 8 5 7-6 7 4" stroke={ink} strokeWidth="1.8" fill="none" opacity=".55" />
        </>
      ) : (
        <>{/* long dress, open coat and belt */}
          <path d="M60 97h40l8 40 22 50H30l22-50Z" fill={cloth} /><path d="M66 97 80 118 94 97Z" fill={skin} />
          <path d="M60 97 40 110 30 146l12 4 12-26ZM100 97l20 13 10 36-12 4-12-26Z" fill={cloth} style={{ filter: 'brightness(1.15)' }} />
          <path d="M53 134h54l2 9H51Z" fill={sash} />{range(6).map((i) => <circle key={i} cx={57 + i * 9.2} cy="138.5" r="2.4" fill={ink} opacity=".5" />)}
          {range(16).map((i) => <circle key={i} cx={46 + ((i * 23) % 69)} cy={152 + ((i * 13) % 32)} r="2" fill={sash} />)}<path d="M66 102q14 18 28 0" stroke="#facc15" strokeWidth="3" fill="none" strokeDasharray="3 2" />
        </>
      )}
      {k.outfit === 0 && <><circle cx="35" cy="152" r="7" fill={skin} /><circle cx="125" cy="152" r="7" fill={skin} /></>}{k.outfit === 1 && <><circle cx="36" cy="150" r="7" fill={skin} /><circle cx="124" cy="150" r="7" fill={skin} /></>}
      <path d="M72 84h16v16q-8 7-16 0Z" fill={skin} /><circle cx="48" cy="62" r="6" fill={skin} /><circle cx="112" cy="62" r="6" fill={skin} /><ellipse cx="80" cy="60" rx="32" ry="33" fill={skin} />
      <path d={k.hair === 0 ? 'M48 54c0-36 64-36 64 0-8-12-18-14-26-12-14 4-30 2-38 12Z' : 'M47 60c0-42 66-42 66 0-4-14-16-20-32-20-18 0-30 6-34 20Z'} fill={hair} />
      <circle cx="68" cy="62" r="4" fill={ink} /><circle cx="92" cy="62" r="4" fill={ink} /><circle cx="60" cy="72" r="5" fill="#fb7185" opacity=".4" /><circle cx="100" cy="72" r="5" fill="#fb7185" opacity=".4" />
      {k.face === 0 && <path d="M70 74q10 9 20 0" stroke={ink} strokeWidth="3" fill="none" strokeLinecap="round" />}{k.face === 1 && <path d="M69 73h22q-2 12-11 12t-11-12Z" fill="#a61e22" />}{k.face === 2 && <><circle cx="68" cy="62" r="9" fill="none" stroke={ink} strokeWidth="2.5" /><circle cx="92" cy="62" r="9" fill="none" stroke={ink} strokeWidth="2.5" /><path d="M77 62h6M73 76q7 5 14 0" stroke={ink} strokeWidth="2.5" fill="none" strokeLinecap="round" /></>}
      {k.head === 1 && <><path d="M46 46c-2-26 16-38 34-38s36 12 34 38c-18-9-50-9-68 0Z" fill="#fff" stroke={ink} strokeWidth="2.5" />{range(5).map((i) => <path key={i} d={`M${58 + i * 9} 14l8 25M${66 + i * 9} 14l-8 25`} stroke={ink} strokeWidth="2" />)}<path d="M45 47c18-10 52-10 70 0" stroke={ink} strokeWidth="5" fill="none" /></>}
      {k.head === 2 && <><path d="M50 40c0-24 60-24 60 0-16-7-44-7-60 0Z" fill={cloth} /><path d="M50 40c16-7 44-7 60 0" stroke={sash} strokeWidth="5" fill="none" /><path d="M66 24l5 5-5 5-5-5ZM80 20l5 5-5 5-5-5ZM94 24l5 5-5 5-5-5Z" fill={sash} /></>}
      {k.head === 3 && <><path d="M48 46c4-26 60-26 64 0-16-9-48-9-64 0Z" fill={sash} />{range(8).map((i) => <circle key={i} cx={50 + i * 8.6} cy={46 - Math.sin((i / 7) * Math.PI) * 6} r="3.4" fill="#facc15" stroke="#a87614" />)}</>}
    </>
  )
}
export function Character({ finish }: GameProps) {
  const { t } = useT()
  const svg = useRef<SVGSVGElement>(null)
  const [k, setK] = useState<Look>(START)
  const [tab, setTab] = useState(0)
  const TABS: { name: Tri; rows: { key: keyof Look; colors?: string[]; count?: number }[] }[] = [
    { name: ['ڕوو', 'الوجه', 'Face'], rows: [{ key: 'skin', colors: SKIN }, { key: 'face', count: 3 }] },
    { name: ['قژ', 'الشعر', 'Hair'], rows: [{ key: 'hair', count: 3 }, { key: 'hairColor', colors: HAIR }] },
    { name: ['سەر', 'الرأس', 'Head'], rows: [{ key: 'head', count: 4 }] },
    { name: ['جل', 'الزي', 'Clothes'], rows: [{ key: 'outfit', count: 2 }, { key: 'cloth', colors: CLOTH }, { key: 'sash', colors: SASH }] },
    { name: ['دوا', 'الخلفية', 'Scene'], rows: [{ key: 'back', colors: BACK }] },
  ]
  return (
    <div className="mx-auto max-w-md">
      <svg ref={svg} viewBox="0 0 160 200" data-character className="mx-auto block w-full max-w-[min(17rem,38dvh)] rounded-3xl"><Person k={k} /></svg>
      <div role="tablist" className="mt-4 grid grid-cols-5 gap-1.5">{TABS.map((x, i) => <button key={i} role="tab" aria-selected={tab === i} onClick={() => { play('tap'); setTab(i) }} className={`min-h-12 rounded-xl font-kufi text-sm font-bold ${tab === i ? 'bg-ink text-white' : 'bg-white ring-2 ring-line ring-inset'}`}>{t(x.name)}</button>)}</div>
      <div className="mt-4 grid min-h-40 content-start gap-3">{TABS[tab].rows.map((r) => (
        <div key={r.key} className="flex flex-wrap justify-center gap-2.5">
          {r.colors ? r.colors.map((c, i) => <button key={c} aria-label={`${i + 1}`} aria-pressed={k[r.key] === i} onClick={() => { play('tap'); setK({ ...k, [r.key]: i }) }} className="size-12 rounded-2xl" style={{ background: c, boxShadow: k[r.key] === i ? '0 0 0 3px #fffdf5, 0 0 0 7px #14352a' : 'inset 0 0 0 2px #0003' }} />)
            : range(r.count!).map((i) => <button key={i} data-look aria-label={`${i + 1}`} aria-pressed={k[r.key] === i} onClick={() => { play('tap'); setK({ ...k, [r.key]: i }) }} className={`h-20 w-[4.4rem] overflow-hidden rounded-2xl ${k[r.key] === i ? 'ring-4 ring-ink' : 'ring-2 ring-line'}`}><svg viewBox={r.key === 'outfit' ? '15 90 130 110' : '34 0 92 110'} preserveAspectRatio="xMidYMid slice" className="size-full"><Person k={{ ...k, [r.key]: i }} /></svg></button>)}
        </div>
      ))}</div>
      <Finish ready={k !== START} onSave={() => saveSvg(svg.current!, 'kurdkids-me')} onDone={() => finish(3)} />
    </div>
  )
}
