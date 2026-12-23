import type { Tri } from '../lib/i18n'

export const SHAPES: { id: string; name: Tri; d: string }[] = [
  { id: 'circle', name: ['بازنە', 'دائرة', 'Circle'], d: 'M50 8a42 42 0 1 0 .1 0Z' },
  { id: 'square', name: ['چوارگۆشە', 'مربع', 'Square'], d: 'M12 12h76v76H12Z' },
  { id: 'triangle', name: ['سێگۆشە', 'مثلث', 'Triangle'], d: 'M50 10 94 88H6Z' },
  { id: 'star', name: ['ئەستێرە', 'نجمة', 'Star'], d: 'M50 6l13 29 32 3-24 21 7 32-28-17-28 17 7-32L5 38l32-3Z' },
  { id: 'heart', name: ['دڵ', 'قلب', 'Heart'], d: 'M50 90C10 60 4 42 10 26c8-18 32-18 40 4 8-22 32-22 40-4 6 16 0 34-40 64Z' },
  { id: 'rect', name: ['لاکێشە', 'مستطيل', 'Rectangle'], d: 'M4 26h92v48H4Z' },
  { id: 'diamond', name: ['لۆزینە', 'معين', 'Diamond'], d: 'M50 4 86 50 50 96 14 50Z' },
  { id: 'hexagon', name: ['شەشگۆشە', 'مسدس', 'Hexagon'], d: 'M27 10h46l23 40-23 40H27L4 50Z' },
]
/** Similar outlines for older children. */
export const TRICKY = ['M12 12h76v76H50V50H12Z', 'M12 12h76v38H50v38H12Z', 'M34 8h32v26h26v32H66v26H34V66H8V34h26Z', 'M34 8h32v26h26v32H34V66H8V34h26Z', 'M8 8h84v30H65v54H35V38H8Z', 'M8 8h30v54h54v30H8Z', 'M10 90V10l40 40 40-40v80Z', 'M10 90V30l40-24 40 24v60H62V60H38v30Z']

export const COLORS: { id: string; name: Tri; hex: string }[] = [
  { id: 'red', name: ['سوور', 'أحمر', 'Red'], hex: '#dc2626' },
  { id: 'yellow', name: ['زەرد', 'أصفر', 'Yellow'], hex: '#facc15' },
  { id: 'green', name: ['سەوز', 'أخضر', 'Green'], hex: '#16a34a' },
  { id: 'blue', name: ['شین', 'أزرق', 'Blue'], hex: '#2563eb' },
  { id: 'orange', name: ['پرتەقاڵی', 'برتقالي', 'Orange'], hex: '#f97316' },
  { id: 'pink', name: ['پەمەیی', 'وردي', 'Pink'], hex: '#f472b6' },
  { id: 'purple', name: ['مۆر', 'بنفسجي', 'Purple'], hex: '#7c3aed' },
  { id: 'brown', name: ['قاوەیی', 'بني', 'Brown'], hex: '#854d0e' },
  { id: 'black', name: ['ڕەش', 'أسود', 'Black'], hex: '#1c1917' },
]
export const Shape = ({ d, fill, size = 64, rotate = 0 }: { d: string; fill: string; size?: number; rotate?: number }) => (
  <svg viewBox="0 0 100 100" width={size} height={size} aria-hidden="true"><path d={d} fill={fill} transform={`rotate(${rotate} 50 50)`} /></svg>
)
