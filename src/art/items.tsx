import type { ReactNode } from 'react'
import type { Tri } from '../lib/i18n'
import { pic } from './pic'

/** Things from Kurdish life: img/it-<id>.webp, or a drawing (viewBox 0 0 100 100) where there is no picture yet. */
export const ITEMS: Record<string, { name: Tri; fact: Tri; art?: ReactNode }> = {
  daf: {
    name: ['دەف', 'الدف', 'Daf'], fact: ['ئامێرێکی مۆسیقایە و ئەڵقەی لە ناوەوەیە.', 'آلة إيقاع في داخلها حلقات.', 'A frame drum with rings inside.'],
  },
  klash: {
    name: ['کڵاش', 'الكلاش', 'Klash'], fact: ['پێڵاوی دەستچنە و بە هەورامان ناسراوە.', 'حذاء منسوج يدويًا تشتهر به هورامان.', 'Hand-woven shoes, known from Hawraman.'],
  },
  jamana: {
    name: ['جامانە', 'الجمانة', 'Jamana'], fact: ['سەرپێچی پیاوانی کوردە.', 'غطاء رأس كردي للرجال.', 'A Kurdish headscarf worn by men.'],
  },
  tea: {
    name: ['چای', 'الشاي', 'Tea'], fact: ['چای لە ئیستیکانی بچووکدا دەخورێتەوە.', 'يُشرب الشاي في استكان صغير.', 'Tea is served in a small waisted glass.'],
  },
  pomegranate: {
    name: ['هەنار', 'الرمان', 'Pomegranate'], fact: ['هەڵەبجە بە هەناری خۆش ناسراوە.', 'تشتهر حلبجة برمانها.', 'Halabja is known for its pomegranates.'],
  },
  newroz: {
    name: ['ئاگری نەورۆز', 'نار نوروز', 'Newroz fire'], fact: ['لە نەورۆزدا، لە ٢١ی ئازار، ئاگر دەکرێتەوە.', 'تُشعل النار في نوروز، ٢١ آذار.', 'Fires are lit for Newroz, 21 March.'],
  },
  citadel: {
    name: ['قەڵای هەولێر', 'قلعة أربيل', 'Erbil Citadel'], fact: ['یەکێکە لە کۆنترین شوێنە ئاوەدانەکانی جیهان.', 'من أقدم الأماكن المأهولة في العالم.', 'One of the oldest inhabited places in the world.'],
  },
  bridge: {
    name: ['پردی دەلال', 'جسر دلال', 'Delal Bridge'], fact: ['پردێکی بەردینی کۆنە لە زاخۆ.', 'جسر حجري قديم في زاخو.', 'An old stone bridge in Zakho.'],
    art: <><path d="M0 74h100v26H0Z" fill="#38bdf8" /><path d="M2 60 50 26l48 34v20H84c0-12-6-18-12-18s-8 6-8 18h-2c0-22-6-30-14-30S34 58 34 80h-4c0-10-4-15-9-15s-9 5-9 15H2Z" fill="#cda06a" stroke="#9b7343" strokeWidth="2" /><path d="M6 60 50 30l44 30" stroke="#9b7343" strokeWidth="2.5" fill="none" strokeDasharray="7 4" /><path d="M6 88q8-5 16 0t16 0 16 0 16 0 16 0" stroke="#e0f2fe" strokeWidth="3" fill="none" strokeLinecap="round" /></>,
  },
  kilim: {
    name: ['بەڕە', 'البساط', 'Kilim'], fact: ['بەڕە بە دەست دەچنرێت و نەخشی جوانی هەیە.', 'بساط يُنسج يدويًا بنقوش جميلة.', 'A flat rug woven by hand with bold patterns.'],
  },
  shimshal: {
    name: ['شمشاڵ', 'الشمشال', 'Shimshal'], fact: ['شوانەکان لە چیاکان شمشاڵ لێدەدەن.', 'ناي يعزفه الرعاة في الجبال.', 'A flute played by shepherds in the mountains.'],
    art: <><g transform="rotate(-38 50 50)"><rect x="2" y="42" width="96" height="16" rx="7" fill="#e0b24a" /><path d="M10 42v16M88 42v16" stroke="#a87614" strokeWidth="4" />{[34, 45, 56, 67, 78].map((x) => <circle key={x} cx={x} cy="50" r="3.6" fill="#5b3a12" />)}</g><path d="M70 26v-16l14-4v15" stroke="#16a34a" strokeWidth="4" fill="none" /><circle cx="66" cy="27" r="5" fill="#16a34a" /><circle cx="80" cy="22" r="5" fill="#16a34a" /></>,
  },
  mashka: {
    name: ['مەشکە', 'المشكة', 'Mashka'], fact: ['مەشکە دەژەنن بۆ دروستکردنی دۆ و کەرە.', 'قربة تُخض لصنع اللبن والزبدة.', 'A skin bag rocked to churn butter.'],
    art: <><path d="M50 6 12 94M50 6l38 88M50 6v26" stroke="#6b4226" strokeWidth="6" strokeLinecap="round" /><path d="M30 34h40" stroke="#c9b18a" strokeWidth="3" /><path d="M14 50c6-8 16-6 24-10 12-5 28-3 36 4 8 6 12 2 16 8-2 6-8 4-12 10-10 14-44 16-54 0-3-6-8-6-10-12Z" fill="#c98b56" stroke="#8a5a30" strokeWidth="2.5" /><path d="M30 34l2 9M70 34l-1 8" stroke="#c9b18a" strokeWidth="4" /><path d="M36 54q14 8 30 0" stroke="#8a5a30" strokeWidth="2.5" fill="none" /></>,
  },
  samovar: {
    name: ['سەماوەر', 'السماور', 'Samovar'], fact: ['ئاوی چای لە سەماوەردا گەرم دەکرێت.', 'يُسخَّن فيه ماء الشاي.', 'It heats the water for tea.'],
  },
  naan: {
    name: ['نانی تەنوور', 'خبز التنور', 'Tandoor bread'], fact: ['نان بە دیواری تەنووری گەرمەوە دەدرێت.', 'يُخبز على جدار التنور الساخن.', 'Bread baked on the wall of a hot clay oven.'],
  },
}
/** Items with a picture, so one card game never mixes two styles. */
export const PICTURED = Object.keys(ITEMS).filter((id) => pic(`it-${id}`))
export const Item = ({ id, size = '100%', className = '' }: { id: string; size?: number | string; className?: string }) => {
  const src = pic(`it-${id}`)
  if (!src) return <svg viewBox="0 0 100 100" width={size} height={size} className={className} aria-hidden="true">{ITEMS[id].art}</svg>
  return <img src={src} alt="" draggable={false} className={`object-contain ${id === 'newroz' ? 'rounded-2xl' : ''} ${className}`} style={{ width: size, height: size }} />
}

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
