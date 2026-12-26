import { Check } from 'lucide-react'
import { useT, type Tri } from '../lib/i18n'
import { togglePrayer, useProfile } from '../lib/store'
import { dayKey, range } from '../lib/util'
import { dailyText } from '../data/adhkar'
import { RAKAHS } from '../data/faith'
import { play } from '../lib/sound'

const WD: Tri[] = [['ی', 'ح', 'S'], ['د', 'ن', 'M'], ['س', 'ث', 'T'], ['چ', 'ر', 'W'], ['پ', 'خ', 'T'], ['هـ', 'ج', 'F'], ['ش', 'س', 'S']]
const square = (c: number, r: number, turn: number) => `M${[0, 1, 2, 3].map((i) => { const a = ((i * 90 + turn) * Math.PI) / 180; return `${(c + r * Math.cos(a)).toFixed(2)} ${(c + r * Math.sin(a)).toFixed(2)}` }).join('L')}Z`
/** The khatam: an eight-pointed star made of two squares. It fills the ground faintly and closes the corners and the top in gold. */
const Khatam = () => (
  <>
    <svg className="absolute inset-0 -z-10 size-full" aria-hidden="true">
      <defs><pattern id="khatam" width="56" height="56" patternUnits="userSpaceOnUse"><g fill="none" stroke="#e9c873" strokeWidth="1.1"><path d={square(28, 20, 0) + square(28, 20, 45) + square(28, 9, 22.5)} /><path d="M28 0v8M28 48v8M0 28h8M48 28h8M0 0l13.9 13.9M56 0 42.1 13.9M0 56l13.9-13.9M56 56 42.1 42.1" /></g></pattern></defs>
      <rect width="100%" height="100%" fill="url(#khatam)" opacity=".16" />
    </svg>
    {['left-0 top-0', 'right-0 top-0 -scale-x-100', 'bottom-0 left-0 -scale-y-100', 'bottom-0 right-0 -scale-100'].map((c) => (
      <svg key={c} className={`absolute size-14 ${c}`} viewBox="0 0 56 56" aria-hidden="true"><path d="M0 0h50c-6 3-8 8-14 9 2 5-1 9-6 9 1 6-4 11-12 12 0 5-4 8-9 6-1 6-6 8-9 14Z" fill="#c9a24a" /><path d={square(15, 9, 0) + square(15, 9, 45)} fill="#0b3b2e" fillRule="nonzero" /><circle cx="15" cy="15" r="3.4" fill="#f3dc9c" /></svg>
    ))}
    <svg className="absolute left-1/2 top-0 h-9 w-24 -translate-x-1/2" viewBox="0 0 96 36" aria-hidden="true"><path d="M0 0h96C80 2 74 10 66 12 62 26 54 28 48 35 42 28 34 26 30 12 22 10 16 2 0 0Z" fill="#c9a24a" /><g transform="translate(35.5 1)"><path d={square(12.5, 9.5, 0) + square(12.5, 9.5, 45)} fill="#0b3b2e" fillRule="nonzero" /><circle cx="12.5" cy="12.5" r="3.6" fill="#f3dc9c" /></g></svg>
  </>
)
/** One short text a day, and the five prayers a child may tick. Ticks are only a reminder and earn nothing. */
export function FaithDay() {
  const { t, n } = useT()
  const p = useProfile()!
  const x = dailyText()
  const today = p.prayers?.[dayKey()] ?? 0
  const week = range(7).map((i) => { const d = new Date(); d.setDate(d.getDate() - (6 - i)); return { d, v: p.prayers?.[dayKey(d)] ?? 0 } })
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <figure className="verse">
        <Khatam />
        <blockquote lang="ar" dir="rtl" className="arabic">{x.text}</blockquote>
        <figcaption className="mt-3"><span className="text-lg leading-relaxed">{t(x.mean)}</span><span className="mx-auto mt-3 block w-fit rounded-full border border-[#d9b65f] px-4 text-sm text-[#f3dc9c]" lang="ar">{x.ref}</span></figcaption>
      </figure>
      <div className="panel grid content-center p-4">
        <h3 className="mb-3 text-center text-lg">{t(['نوێژەکانی ئەمڕۆم', 'صلواتي اليوم', 'My prayers today'])}</h3>
        <div className="grid grid-cols-5 gap-1.5">{RAKAHS.map((r, i) => { const on = !!(today & (1 << i)); return (
          <button key={r.name[2]} role="checkbox" aria-checked={on} data-prayer={i} onClick={() => { play(on ? 'tap' : 'good'); togglePrayer(i) }} className="grid justify-items-center gap-1.5 py-1">
            <span className={`grid size-12 place-items-center rounded-t-full rounded-b-lg ${on ? 'bg-[#0f766e] text-white' : 'bg-white ring-2 ring-teal-500 ring-inset'}`}>{on && <Check strokeWidth={4} size={24} />}</span>
            <span className="font-kufi text-xs font-bold leading-tight">{t(r.name)}</span>
          </button>) })}</div>
        <div className="mt-4 grid grid-cols-7 gap-1 border-t-2 border-line pt-3" aria-label={t(['٧ ڕۆژی ڕابردوو', 'آخر ٧ أيام', 'Last 7 days'])}>{week.map(({ d, v }, i) => { const c = range(5).filter((b) => v & (1 << b)).length; return (
          <div key={i} className="grid justify-items-center gap-1 text-xs"><span className="flex h-9 w-4 flex-col-reverse gap-px overflow-hidden rounded-t-full">{range(5).map((b) => <i key={b} className={`w-full flex-1 ${b < c ? 'bg-teal-500' : 'bg-line'}`} />)}</span><span className={i === 6 ? 'font-bold' : 'text-soft'}>{t(WD[d.getDay()])}</span><span className="sr-only">{n(c)}</span></div>) })}</div>
      </div>
    </div>
  )
}
