import type { ReactNode } from 'react'
import type { Tri } from '../lib/i18n'

/** Things from Kurdish life, drawn for KurdKids. viewBox 0 0 100 100. */
export const ITEMS: Record<string, { name: Tri; fact: Tri; art: ReactNode }> = {
  daf: {
    name: ['دەف', 'الدف', 'Daf'], fact: ['ئامێرێکی مۆسیقایە و ئەڵقەی لە ناوەوەیە.', 'آلة إيقاع في داخلها حلقات.', 'A frame drum with rings inside.'],
    art: <><circle cx="50" cy="50" r="42" fill="#7a4522" /><circle cx="50" cy="50" r="35" fill="#fbe8c6" /><circle cx="50" cy="50" r="24" fill="none" stroke="#c98b43" strokeWidth="2.5" strokeDasharray="3 6" /><path d="M50 38l12 12-12 12-12-12Z" fill="#c1272d" />{[20, 70, 110, 160, 200, 250, 290, 340].map((a) => <circle key={a} cx={50 + 38.5 * Math.cos(a / 57.3)} cy={50 + 38.5 * Math.sin(a / 57.3)} r="3" fill="#e8c14a" />)}</>,
  },
  klash: {
    name: ['کڵاش', 'الكلاش', 'Klash'], fact: ['پێڵاوی دەستچنە و بە هەورامان ناسراوە.', 'حذاء منسوج يدويًا تشتهر به هورامان.', 'Hand-woven shoes, known from Hawraman.'],
    art: <><path d="M8 66c0-14 6-30 20-32 8 0 10 8 18 14 14 8 44 6 46 22v4H8Z" fill="#fffaf0" stroke="#d9cfb8" strokeWidth="2" /><path d="M6 72h88q0 11-10 11H16Q6 83 6 72Z" fill="#3b6ea5" /><path d="M28 34c-5 5-6 13-1 19 8 0 14-2 19-5C38 42 36 34 28 34Z" fill="#8a6a48" />{[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M${50 + i * 8} ${54 + i * 1.5}l-5 14`} stroke="#d9cfb8" strokeWidth="2.5" />)}<path d="M8 76h82" stroke="#f3e2b3" strokeWidth="2" strokeDasharray="5 4" /></>,
  },
  jamana: {
    name: ['جامانە', 'الجمانة', 'Jamana'], fact: ['سەرپێچی پیاوانی کوردە.', 'غطاء رأس كردي للرجال.', 'A Kurdish headscarf worn by men.'],
    art: <><clipPath id="it-j"><path d="M10 58c0-30 18-44 40-44s40 14 40 44c-8 18-72 18-80 0Z" /></clipPath><path d="M10 58c0-30 18-44 40-44s40 14 40 44c-8 18-72 18-80 0Z" fill="#fff" stroke="#26302c" strokeWidth="3" /><g clipPath="url(#it-j)" stroke="#26302c" strokeWidth="3">{[...Array(11)].map((_, i) => <path key={i} d={`M${-20 + i * 12} 10l34 66M${120 - i * 12} 10l-34 66`} />)}</g><path d="M12 60c22 14 54 14 76 0M18 42c20 10 44 10 64 0" stroke="#26302c" strokeWidth="4" fill="none" /><path d="M78 66c10 6 12 16 8 26l-6-8-7 7c1-8-1-16-5-20Z" fill="#fff" stroke="#26302c" strokeWidth="3" strokeLinejoin="round" /></>,
  },
  tea: {
    name: ['چای', 'الشاي', 'Tea'], fact: ['چای لە ئیستیکانی بچووکدا دەخورێتەوە.', 'يُشرب الشاي في استكان صغير.', 'Tea is served in a small waisted glass.'],
    art: <><ellipse cx="50" cy="86" rx="36" ry="8" fill="#e9edf2" stroke="#c1272d" strokeWidth="3" /><path d="M30 26h40c0 14-8 16-8 26s8 12 6 32H32c-2-20 6-22 6-32s-8-12-8-26Z" fill="#fff" opacity=".7" stroke="#b9c6d1" strokeWidth="2" /><path d="M32 36h36c-2 8-6 10-6 16 0 10 7 12 6 30H32c-1-18 6-20 6-30 0-6-4-8-6-16Z" fill="#b5451b" /><path d="M31 27h38" stroke="#e8c14a" strokeWidth="3" /><path d="M42 18q-5-6 0-12M56 18q5-6 0-12" stroke="#b9c6d1" strokeWidth="3" fill="none" strokeLinecap="round" /></>,
  },
  pomegranate: {
    name: ['هەنار', 'الرمان', 'Pomegranate'], fact: ['هەڵەبجە بە هەناری خۆش ناسراوە.', 'تشتهر حلبجة برمانها.', 'Halabja is known for its pomegranates.'],
    art: <><path d="M40 20l-4-14 9 7 5-10 5 10 9-7-4 14Z" fill="#b71f2d" /><circle cx="50" cy="55" r="36" fill="#d62839" /><path d="M50 34c16-4 28 8 26 24-2 14-14 22-26 20-10-4-14-12-12-24 1-10 4-18 12-20Z" fill="#ffe6cf" />{[[52, 44], [62, 46], [46, 54], [57, 55], [68, 56], [50, 65], [61, 66]].map(([x, y]) => <circle key={x * y} cx={x} cy={y} r="5" fill="#a30f2d" />)}</>,
  },
  newroz: {
    name: ['ئاگری نەورۆز', 'نار نوروز', 'Newroz fire'], fact: ['لە نەورۆزدا، لە ٢١ی ئازار، ئاگر دەکرێتەوە.', 'تُشعل النار في نوروز، ٢١ آذار.', 'Fires are lit for Newroz, 21 March.'],
    art: <><path d="M18 82l64 10M82 82l-64 10" stroke="#6b4226" strokeWidth="9" strokeLinecap="round" /><path d="M50 6c6 18 28 28 26 52-1 18-12 26-26 26S25 76 24 58c-1-12 8-18 10-28 6 4 8 8 8 14 8-10 10-24 8-38Z" fill="#fb923c" /><path d="M51 38c4 10 14 14 12 28-1 10-6 16-13 16s-13-6-13-15c0-8 6-10 6-17 4 2 5 5 5 8 4-6 4-12 3-20Z" fill="#facc15" /></>,
  },
  citadel: {
    name: ['قەڵای هەولێر', 'قلعة أربيل', 'Erbil Citadel'], fact: ['یەکێکە لە کۆنترین شوێنە ئاوەدانەکانی جیهان.', 'من أقدم الأماكن المأهولة في العالم.', 'One of the oldest inhabited places in the world.'],
    art: <><path d="M4 90 18 52h64l14 38Z" fill="#d9a766" /><path d="M16 54V34h8v-6h10v6h6V20h20v14h6v-6h10v6h8v20Z" fill="#c88746" /><path d="M42 54V38a8 8 0 0 1 16 0v16Z" fill="#6b4226" />{[22, 32, 66, 76].map((x) => <path key={x} d={`M${x - 3} 50v-7a3 3 0 0 1 6 0v7Z`} fill="#6b4226" />)}<path d="M14 66h72M10 78h80" stroke="#c88746" strokeWidth="2" strokeDasharray="9 5" /></>,
  },
  bridge: {
    name: ['پردی دەلال', 'جسر دلال', 'Delal Bridge'], fact: ['پردێکی بەردینی کۆنە لە زاخۆ.', 'جسر حجري قديم في زاخو.', 'An old stone bridge in Zakho.'],
    art: <><path d="M0 74h100v26H0Z" fill="#38bdf8" /><path d="M2 60 50 26l48 34v20H84c0-12-6-18-12-18s-8 6-8 18h-2c0-22-6-30-14-30S34 58 34 80h-4c0-10-4-15-9-15s-9 5-9 15H2Z" fill="#cda06a" stroke="#9b7343" strokeWidth="2" /><path d="M6 60 50 30l44 30" stroke="#9b7343" strokeWidth="2.5" fill="none" strokeDasharray="7 4" /><path d="M6 88q8-5 16 0t16 0 16 0 16 0 16 0" stroke="#e0f2fe" strokeWidth="3" fill="none" strokeLinecap="round" /></>,
  },
  kilim: {
    name: ['بەڕە', 'البساط', 'Kilim'], fact: ['بەڕە بە دەست دەچنرێت و نەخشی جوانی هەیە.', 'بساط يُنسج يدويًا بنقوش جميلة.', 'A flat rug woven by hand with bold patterns.'],
    art: <><path d="M14 10h72v80H14Z" fill="#c1272d" />{[...Array(9)].map((_, i) => <path key={i} d={`M${18 + i * 8} 2v8M${18 + i * 8} 90v8`} stroke="#f3e2b3" strokeWidth="3" />)}<path d="M50 16 62 28h-6v8h8v-6l12 20-12 20v-6h-8v8h6L50 84 38 72h6v-8h-8v6L24 50l12-20v6h8v-8h-6Z" fill="#facc15" /><path d="M50 36l14 14-14 14-14-14Z" fill="#16a34a" /><path d="M50 43l7 7-7 7-7-7Z" fill="#fffdf5" /><path d="M18 14v72M82 14v72" stroke="#1d4f91" strokeWidth="5" strokeDasharray="6 5" /></>,
  },
  shimshal: {
    name: ['شمشاڵ', 'الشمشال', 'Shimshal'], fact: ['شوانەکان لە چیاکان شمشاڵ لێدەدەن.', 'ناي يعزفه الرعاة في الجبال.', 'A flute played by shepherds in the mountains.'],
    art: <><g transform="rotate(-38 50 50)"><rect x="2" y="42" width="96" height="16" rx="7" fill="#e0b24a" /><path d="M10 42v16M88 42v16" stroke="#a87614" strokeWidth="4" />{[34, 45, 56, 67, 78].map((x) => <circle key={x} cx={x} cy="50" r="3.6" fill="#5b3a12" />)}</g><path d="M70 26v-16l14-4v15" stroke="#16a34a" strokeWidth="4" fill="none" /><circle cx="66" cy="27" r="5" fill="#16a34a" /><circle cx="80" cy="22" r="5" fill="#16a34a" /></>,
  },
  mashka: {
    name: ['مەشکە', 'المشكة', 'Mashka'], fact: ['مەشکە دەژەنن بۆ دروستکردنی دۆ و کەرە.', 'قربة تُخض لصنع اللبن والزبدة.', 'A skin bag rocked to churn butter.'],
    art: <><path d="M50 6 12 94M50 6l38 88M50 6v26" stroke="#6b4226" strokeWidth="6" strokeLinecap="round" /><path d="M30 34h40" stroke="#c9b18a" strokeWidth="3" /><path d="M14 50c6-8 16-6 24-10 12-5 28-3 36 4 8 6 12 2 16 8-2 6-8 4-12 10-10 14-44 16-54 0-3-6-8-6-10-12Z" fill="#c98b56" stroke="#8a5a30" strokeWidth="2.5" /><path d="M30 34l2 9M70 34l-1 8" stroke="#c9b18a" strokeWidth="4" /><path d="M36 54q14 8 30 0" stroke="#8a5a30" strokeWidth="2.5" fill="none" /></>,
  },
  naan: {
    name: ['نانی تەنوور', 'خبز التنور', 'Tandoor bread'], fact: ['نان بە دیواری تەنووری گەرمەوە دەدرێت.', 'يُخبز على جدار التنور الساخن.', 'Bread baked on the wall of a hot clay oven.'],
    art: <><path d="M22 92C10 66 16 48 26 40h48c10 8 16 26 4 52Z" fill="#a9653a" /><ellipse cx="50" cy="42" rx="27" ry="10" fill="#3b1d0f" /><ellipse cx="50" cy="44" rx="18" ry="5" fill="#fb923c" /><ellipse cx="50" cy="26" rx="32" ry="19" fill="#eec27c" stroke="#c98b43" strokeWidth="3" />{[[36, 20], [50, 16], [63, 22], [42, 32], [57, 33], [70, 28], [29, 28]].map(([x, y]) => <ellipse key={x} cx={x} cy={y} rx="4" ry="2.5" fill="#b9762f" />)}<path d="M20 66l6 6 6-6 6 6 6-6 6 6 6-6 6 6 6-6 6 6 6-6" stroke="#f3e2b3" strokeWidth="2.5" fill="none" /></>,
  },
}
export const ITEM_IDS = Object.keys(ITEMS)
export const Item = ({ id, size = '100%', className }: { id: string; size?: number | string; className?: string }) => (
  <svg viewBox="0 0 100 100" width={size} height={size} className={className} aria-hidden="true">{ITEMS[id].art}</svg>
)

export function Sock({ color, accent, size = '100%' }: { color: string; accent: string; size?: number | string }) {
  return (
    <svg viewBox="0 0 80 100" width={size} height={size} aria-hidden="true">
      <path d="M18 6h36v44c0 6 20 14 20 28 0 12-10 17-24 17H34C22 95 18 86 18 74Z" fill={color} />
      <path d="M18 6h36v13H18Z" fill={accent} />
      <path d="M18 30l6 6 6-6 6 6 6-6 6 6 6-6M18 44l6 6 6-6 6 6 6-6 6 6 6-6" stroke={accent} strokeWidth="4" fill="none" strokeLinejoin="round" />
      <path d="M36 60l9 9-9 9-9-9Z" fill={accent} /><path d="M58 92c-4-8 2-20 14-20" stroke={accent} strokeWidth="5" fill="none" />
    </svg>
  )
}
