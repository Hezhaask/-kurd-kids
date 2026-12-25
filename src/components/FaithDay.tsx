import { Check } from 'lucide-react'
import { useT, type Tri } from '../lib/i18n'
import { togglePrayer, useProfile } from '../lib/store'
import { dayKey, range } from '../lib/util'
import { dailyText } from '../data/adhkar'
import { RAKAHS } from '../data/faith'
import { play } from '../lib/sound'

const WD: Tri[] = [['ی', 'ح', 'S'], ['د', 'ن', 'M'], ['س', 'ث', 'T'], ['چ', 'ر', 'W'], ['پ', 'خ', 'T'], ['هـ', 'ج', 'F'], ['ش', 'س', 'S']]
/** One short text a day, and the five prayers a child may tick. Ticks are only a reminder and earn nothing. */
export function FaithDay() {
  const { t, n } = useT()
  const p = useProfile()!
  const x = dailyText()
  const today = p.prayers?.[dayKey()] ?? 0
  const week = range(7).map((i) => { const d = new Date(); d.setDate(d.getDate() - (6 - i)); return { d, v: p.prayers?.[dayKey(d)] ?? 0 } })
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <figure className="grid content-center rounded-3xl bg-[#134e4a] p-5 text-center text-white">
        <blockquote lang="ar" dir="rtl" className="arabic text-[1.7rem]">{x.text}</blockquote>
        <figcaption className="mt-3"><span className="text-lg">{t(x.mean)}</span><span className="mt-2 block text-sm text-teal-200" lang="ar">{x.ref}</span></figcaption>
      </figure>
      <div className="panel p-4">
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
