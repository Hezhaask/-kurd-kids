import { useState } from 'react'
import { Pause, Play as PlayIcon, Repeat } from 'lucide-react'
import { useT, UI } from '../lib/i18n'
import { play } from '../lib/sound'
import { learnText, useProfile } from '../lib/store'
import { AFTER, LESSONS, type Lesson } from '../data/adhkar'
import { ayahMark, exercises } from '../data/quran'
import { Stars } from '../components/ui'
import { Tiles, useReciter } from './Quran'
import type { GameProps } from './types'

const AFTER_TITLE = { title: ['زیکری دوای نوێژ', 'أذكار بعد الصلاة', 'After the prayer'], when: ['دوای سەلامدانەوە', 'بعد السلام', 'After the salam'] } as const

/** The words of the prayer: read, listen, understand, then put them in order. */
export default function Adhkar({ finish }: GameProps) {
  const { t } = useT()
  const done = useProfile()!.adhkar ?? {}
  const [open, setOpen] = useState<string | null>(null)
  const end = (id: string) => (stars: number) => { learnText(id, stars); finish(stars) }
  const back = () => setOpen(null)
  if (open === 'after') return <After onBack={back} onDone={() => end('after')(3)} />
  const lesson = LESSONS.find((x) => x.id === open)
  if (lesson) return <Text x={lesson} onBack={back} onDone={end(lesson.id)} />
  const row = (id: string, title: string, when: string) => (
    <li key={id}><button data-lesson={id} onClick={() => { setOpen(id); scrollTo(0, 0) }} className={`flex w-full items-center gap-3 rounded-3xl p-4 text-start ${done[id] ? 'bg-teal-200' : 'bg-white ring-2 ring-line ring-inset'}`}><span className="min-w-0 flex-1"><b className="block font-kufi text-lg">{title}</b><span className="text-soft">{when}</span></span><Stars n={done[id] ?? 0} /></button></li>
  )
  return <ol className="mx-auto grid max-w-xl gap-3">{LESSONS.slice(0, 3).map((x) => row(x.id, t(x.title), t(x.when)))}{row('after', t(AFTER_TITLE.title), t(AFTER_TITLE.when))}{LESSONS.slice(3).map((x) => row(x.id, t(x.title), t(x.when)))}</ol>
}

function Text({ x, onBack, onDone }: { x: Lesson; onBack: () => void; onDone: (stars: number) => void }) {
  const { t, n } = useT()
  const [test, setTest] = useState(false)
  const [times, setTimes] = useState(3)
  const q = x.quran
  const { now, failed, start, stop } = useReciter(q?.s ?? { n: 0, name: '', v: [] })
  const whole = !!q && q.from === q.to // one ayah shown in several lines
  return (
    <div className="mx-auto max-w-2xl">
      <div className="mb-4 flex items-center justify-between gap-3"><button className="btn btn-plain btn-sm" onClick={() => { stop(); if (test) setTest(false); else onBack() }}>{t(UI.back)}</button><h2 className="text-xl">{t(x.title)}</h2></div>
      {test ? <Tiles sets={exercises({ n: 0, name: '', v: x.lines }, !!q && !whole)} onDone={onDone} /> : (
        <>
          {q && <div className="mb-3 flex flex-wrap items-center justify-center gap-2.5">
            <button className="btn btn-sm" data-listen onClick={() => (now >= 0 ? stop() : start(q.from, q.to, times))}>{now >= 0 ? <Pause size={20} /> : <PlayIcon size={20} />}{now >= 0 ? t(['بوەستێنە', 'إيقاف', 'Stop']) : t(['گوێ بگرە', 'استمع', 'Listen'])}</button>
            <button className="btn btn-plain btn-sm" aria-label={t(['دووبارەکردنەوە', 'تكرار', 'Repeat'])} onClick={() => setTimes(times === 3 ? 1 : 3)}><Repeat size={20} />{n(times)}×</button>
          </div>}
          {failed && <p role="alert" className="mb-3 rounded-2xl bg-amber-100 p-3 text-center font-bold">{t(['دەنگەکە نەکرایەوە. بۆ گوێگرتن ئینتەرنێت پێویستە.', 'تعذّر تشغيل الصوت. الاستماع يحتاج إلى الإنترنت.', 'The sound did not open. Listening needs the internet.'])}</p>}
          <ol className="grid gap-3">{x.lines.map((line, i) => {
            const on = whole ? now === q!.from : q ? now === i + 1 : false
            const text = <>{line} {q && !whole && <span className="text-[#0f766e]">{ayahMark(i + 1)}</span>}</>
            return (
              <li key={i} className={`panel px-4 pb-4 pt-1 text-center ${on ? '!bg-sun' : ''}`}>
                {q && !whole ? <button data-ayah={i + 1} lang="ar" dir="rtl" className="arabic w-full text-[1.7rem]" onClick={() => start(i + 1, i + 1, times)}>{text}</button> : <p lang="ar" dir="rtl" className="arabic text-[1.7rem]">{text}</p>}
                <p className="mt-1">{t(x.means[i])}</p>
              </li>
            )
          })}</ol>
          <p className="mt-3 text-center text-sm text-soft">{t(x.ref)}{q && `، ${t(['دەنگ: ئەلحوسەری، everyayah.com', 'الصوت: الحصري، everyayah.com', 'Recitation: al-Husary, everyayah.com'])}`}</p>
          <button className="btn mt-5 w-full" data-totest onClick={() => { stop(); setTest(true); scrollTo(0, 0) }}>{t(['ئێستا خۆت تاقی بکەرەوە', 'اختبر نفسك الآن', 'Now test yourself'])}</button>
        </>
      )}
    </div>
  )
}

/** Says each dhikr as often as the hadith says; one tap for each. */
function After({ onBack, onDone }: { onBack: () => void; onDone: () => void }) {
  const { t, n } = useT()
  const [i, setI] = useState(0)
  const [k, setK] = useState(0)
  const d = AFTER[i]
  const tap = () => {
    if (k + 1 < d.times) { play('tap'); return setK(k + 1) }
    play('good')
    if (i + 1 < AFTER.length) { setI(i + 1); setK(0) } else onDone()
  }
  return (
    <div className="mx-auto max-w-xl text-center">
      <div className="mb-4 flex items-center justify-between gap-3"><button className="btn btn-plain btn-sm" onClick={onBack}>{t(UI.back)}</button><h2 className="text-xl">{t(AFTER_TITLE.title)}</h2></div>
      <div className="mb-4 flex gap-1.5">{AFTER.map((_, j) => <span key={j} className={`h-3 flex-1 rounded-full ${j < i ? 'bg-leaf' : j === i ? 'bg-sun' : 'bg-line'}`} />)}</div>
      <div key={i} className="panel px-4 pb-5 pt-1" style={{ animation: 'pop .3s' }}><p lang="ar" dir="rtl" className="arabic text-3xl">{d.say}</p><p className="mt-2">{t(d.mean)}</p></div>
      <button data-count={d.times - k} onClick={tap} aria-label={`${t(['بیڵێ و دەستی لێ بدە', 'قلها ثم المس', 'Say it, then tap'])} ${n(k)} / ${n(d.times)}`} className="mx-auto mt-6 grid size-52 place-items-center content-center rounded-full bg-teal-300 text-[#134e4a] shadow-[0_8px_0_#0f766e] active:translate-y-1.5 active:shadow-[0_2px_0_#0f766e]" style={{ background: `conic-gradient(#5eead4 ${(k / d.times) * 360}deg, #ccfbf1 0)` }}>
        <b className="font-kufi text-6xl leading-tight">{n(k)}</b><span className="font-kufi font-bold">{n(d.times)} {t(['جار', 'مرات', 'times'])}</span>
      </button>
      <p className="mt-5 text-soft">{t(['بیڵێ و بۆ هەر جارێک دەستێکی لێ بدە.', 'قلها والمس مرة لكل ذكر.', 'Say it, and tap once each time.'])}</p>
      <p className="mt-2 text-sm text-soft">{t(['موسلیم ٥٩١ و ٥٩٧', 'مسلم ٥٩١ و٥٩٧', 'Muslim 591 and 597'])}</p>
    </div>
  )
}
