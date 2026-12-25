import { useEffect, useRef, useState } from 'react'
import { BookOpen, Eye, EyeOff, Lock, Pause, Play as PlayIcon, Repeat, UserCheck } from 'lucide-react'
import { useT, UI } from '../lib/i18n'
import { play } from '../lib/sound'
import { between, shuffle } from '../lib/util'
import { learnSurah, useProfile } from '../lib/store'
import { REWARDS } from '../lib/rewards'
import { BASMALA, SURAHS, ayahMark, exercises, recitation, type Surah } from '../data/quran'
import { Stars } from '../components/ui'
import { useAlive } from './match'
import { starsFor, type GameProps } from './types'

export default function Quran({ finish }: GameProps) {
  const { t, n } = useT()
  const p = useProfile()!
  const done = p.surahs ?? {}
  const [open, setOpen] = useState<Surah | null>(null)
  const count = SURAHS.filter((s) => done[s.n]).length
  if (open) return <Lesson s={open} onBack={() => setOpen(null)} onDone={(stars) => { const first = learnSurah(open.n, stars); finish(stars, first ? REWARDS.surah : 0) }} />
  return (
    <div className="mx-auto max-w-2xl">
      <div className="panel p-4">
        <p className="flex justify-between font-kufi font-bold"><span>{t(['سورەتی لەبەرکراو', 'السور المحفوظة', 'Surahs memorized'])}</span><span data-learned={count}>{n(count)} / {n(SURAHS.length)}</span></p>
        <div className="mt-2 h-4 overflow-hidden rounded-full bg-line"><div className="h-full rounded-full bg-leaf" style={{ width: `${(count / SURAHS.length) * 100}%` }} /></div>
        <p className="mt-2 text-sm text-soft">{t([`بۆ هەر سورەتێکی نوێ ${n(REWARDS.surah)} سکەی زیادە وەردەگریت.`, `لكل سورة جديدة ${n(REWARDS.surah)} قطعة إضافية.`, `Every new surah earns ${REWARDS.surah} extra coins.`])}</p>
      </div>
      <ol className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
        {SURAHS.map((s, i) => {
          const free = i === 0 || !!done[s.n] || !!done[SURAHS[i - 1].n]
          return (
            <li key={s.n}>
              <button data-surah={s.n} disabled={!free} onClick={() => { play('tap'); setOpen(s); scrollTo(0, 0) }} className={`grid min-h-32 w-full place-items-center content-center gap-1 rounded-3xl p-3 ${done[s.n] ? 'bg-teal-200' : free ? 'bg-sun' : 'bg-white opacity-60 ring-2 ring-line ring-inset'}`}>
                <span lang="ar" className="arabic text-3xl leading-relaxed">{s.name}</span>
                <span className="text-sm">{n(s.v.length)} {t(['ئایەت', 'آيات', 'ayahs'])}</span>
                {done[s.n] ? <Stars n={done[s.n]} /> : free ? <b className="font-kufi text-sm">{t(['فێری ببە', 'تعلّمها', 'Learn it'])}</b> : <Lock size={18} />}
              </button>
            </li>
          )
        })}
      </ol>
    </div>
  )
}

/** Plays ayahs one after another through a single element, which iPhones need to go on after the first tap. */
export function useReciter(s: Surah) {
  const el = useRef<HTMLAudioElement | null>(null)
  const [now, setNow] = useState(-1)
  const [failed, setFailed] = useState(false)
  useEffect(() => () => { el.current?.pause(); if (el.current) el.current.onended = el.current.onerror = null }, [])
  const stop = () => { el.current?.pause(); setNow(-1) }
  /** Plays ayahs from..to (0 is the basmala), each one `times` times. */
  const start = (from: number, to: number, times: number) => {
    const a = (el.current ??= new Audio())
    let i = from, left = times
    const fail = () => { setNow(-1); setFailed(true) }
    const go = () => {
      setNow(i); a.src = recitation(s.n, i)
      a.play().catch((e: Error) => { if (e.name !== 'AbortError') fail() })
    }
    a.onended = () => {
      if (--left > 0) return go()
      left = times
      if (i < to) { i++; go() } else setNow(-1)
    }
    a.onerror = fail
    setFailed(false); go()
  }
  return { now, failed, start, stop }
}

type Stage = 'listen' | 'hide' | 'test'
function Lesson({ s, onBack, onDone }: { s: Surah; onBack: () => void; onDone: (stars: number) => void }) {
  const { t, n } = useT()
  const [stage, setStage] = useState<Stage>('listen')
  const [times, setTimes] = useState(3)
  const [veil, setVeil] = useState<'half' | 'all'>('half')
  const [seen, setSeen] = useState<string[]>([])
  const { now, failed, start, stop } = useReciter(s)
  const go = (x: Stage) => { play('tap'); stop(); setSeen([]); setStage(x); scrollTo(0, 0) }
  const TABS: [Stage, string][] = [['listen', t(['گوێ بگرە', 'استمع', 'Listen'])], ['hide', t(['لەبەری بکە', 'احفظ', 'Memorize'])], ['test', t(['تاقیکردنەوە', 'اختبار', 'Test'])]]
  return (
    <div className="mx-auto max-w-2xl" data-stage={stage}>
      <div className="mb-3 flex items-center justify-between gap-3"><button className="btn btn-plain btn-sm" onClick={() => { stop(); onBack() }}>{t(UI.back)}</button><h2 lang="ar" className="arabic text-3xl">سورة {s.name}</h2></div>
      <div role="tablist" className="grid grid-cols-3 gap-2">{TABS.map(([x, name]) => <button key={x} role="tab" data-tab={x} aria-selected={stage === x} onClick={() => go(x)} className={`min-h-12 rounded-xl font-kufi text-sm font-bold ${stage === x ? 'bg-ink text-white' : 'bg-white ring-2 ring-line ring-inset'}`}>{name}</button>)}</div>

      {stage !== 'test' && (
        <>
          <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
            {stage === 'listen' && <>
              <button className="btn btn-sm" data-listen onClick={() => (now >= 0 ? stop() : start(0, s.v.length, times))}>{now >= 0 ? <Pause size={20} /> : <PlayIcon size={20} />}{now >= 0 ? t(['بوەستێنە', 'إيقاف', 'Stop']) : t(['هەموو سورەتەکە', 'السورة كاملة', 'Whole surah'])}</button>
              <button className="btn btn-plain btn-sm" aria-label={t(['دووبارەکردنەوەی هەر ئایەتێک', 'تكرار كل آية', 'Repeat each ayah'])} onClick={() => { play('tap'); setTimes(times === 3 ? 1 : 3) }}><Repeat size={20} />{n(times)}×</button>
            </>}
            {stage === 'hide' && <button className="btn btn-plain btn-sm" data-veil onClick={() => { play('tap'); setSeen([]); setVeil(veil === 'half' ? 'all' : 'half') }}>{veil === 'half' ? <EyeOff size={20} /> : <Eye size={20} />}{veil === 'half' ? t(['هەمووی بشارەوە', 'أخفِ الكل', 'Hide everything']) : t(['هەندێکی پیشان بدە', 'أظهر بعضها', 'Show some'])}</button>}
          </div>
          <p className="mt-3 text-center text-soft">{stage === 'listen' ? t(['دەست لە ئایەتێک بدە تا گوێی لێ بگریت، و لەگەڵیدا بیڵێرەوە.', 'المس آية لتسمعها، ورددها مع القارئ.', 'Tap an ayah to hear it, and say it along.']) : t(['لەبەر بیخوێنە. ئەگەر لەبیرت چوو، دەست لە وشە شاراوەکە بدە.', 'اقرأ من حفظك، وإن نسيت فالمس الكلمة المخفية.', 'Recite from memory. If you forget, tap the hidden word.'])}</p>
          {failed && <p role="alert" className="mt-3 rounded-2xl bg-amber-100 p-3 text-center font-bold">{t(['دەنگەکە نەکرایەوە. بۆ گوێگرتن ئینتەرنێت پێویستە، بەڵام بێ دەنگیش دەتوانیت لەبەری بکەیت.', 'تعذّر تشغيل الصوت. الاستماع يحتاج إلى الإنترنت، لكن يمكنك الحفظ بدونه.', 'The sound did not open. Listening needs the internet, but you can still memorize without it.'])}</p>}
          <div className="panel mt-4 p-4 text-center" lang="ar" dir="rtl">
            <p className={`arabic rounded-xl text-2xl ${now === 0 ? 'bg-sun' : ''}`}>{BASMALA}</p>
            <div className="mt-2 grid gap-1.5">{s.v.map((text, i) => stage === 'listen'
              ? <button key={i} data-ayah={i + 1} onClick={() => start(i + 1, i + 1, times)} className={`arabic rounded-2xl px-2 py-1.5 text-[1.7rem] ${now === i + 1 ? 'bg-sun' : 'active:bg-line'}`}>{text} <span className="text-[#0f766e]">{ayahMark(i + 1)}</span></button>
              : <p key={i} className="arabic flex flex-wrap items-center justify-center gap-x-2 px-2 py-1.5 text-[1.7rem]">{text.split(' ').map((w, k) => {
                const id = `${i}-${k}`
                const hidden = (veil === 'all' || k % 2 === 1 || (k === 0 && i % 2 === 1)) && !seen.includes(id)
                return hidden ? <button key={k} data-hidden aria-label={t(['وشەی شاراوە', 'كلمة مخفية', 'Hidden word'])} onClick={() => setSeen([...seen, id])} className="relative rounded-xl bg-teal-200 px-1"><span className="invisible">{w}</span></button> : <span key={k}>{w}</span>
              })}<span className="text-[#0f766e]">{ayahMark(i + 1)}</span></p>)}</div>
          </div>
          <button className="btn mt-5 w-full" data-forward onClick={() => go(stage === 'listen' ? 'hide' : 'test')}>{stage === 'listen' ? t(['ئێستا با لەبەری بکەین', 'والآن لنحفظها', 'Now let’s memorize it']) : t(['ئامادەم بۆ تاقیکردنەوە', 'أنا مستعد للاختبار', 'I’m ready for the test'])}</button>
        </>
      )}
      {stage === 'test' && <Test s={s} onDone={onDone} />}
      <p className="mt-6 text-center text-xs text-soft">{t(['دەنگ: مەحموود خەلیل ئەلحوسەری، everyayah.com', 'الصوت: محمود خليل الحصري، everyayah.com', 'Recitation: Mahmoud Khalil al-Husary, everyayah.com'])}</p>
    </div>
  )
}

function Test({ s, onDone }: { s: Surah; onDone: (stars: number) => void }) {
  const { t } = useT()
  const [how, setHow] = useState<'tiles' | 'adult' | null>(null)
  if (how === 'tiles') return <Tiles sets={exercises(s)} onDone={onDone} />
  if (how === 'adult') return <Adult s={s} onDone={onDone} />
  return (
    <div className="mt-5 grid gap-4 sm:grid-cols-2">
      <button data-tiles onClick={() => { play('tap'); setHow('tiles') }} className="panel grid justify-items-center gap-2 p-6"><BookOpen size={44} className="text-[#0f766e]" /><b className="font-kufi text-lg">{t(['ئایەتەکان ڕێک دەخەم', 'أرتب الآيات', 'I’ll put the words in order'])}</b><span className="text-soft">{t(['وشەکان بە ڕیز لە جێی خۆیان دابنێ.', 'ضع الكلمات في ترتيبها.', 'Place the words in their right order.'])}</span></button>
      <button data-adult onClick={() => { play('tap'); setHow('adult') }} className="panel grid justify-items-center gap-2 p-6"><UserCheck size={44} className="text-[#0f766e]" /><b className="font-kufi text-lg">{t(['بۆ گەورەیەکی دەخوێنمەوە', 'أسمّعها لشخص كبير', 'I’ll recite to a grown-up'])}</b><span className="text-soft">{t(['بۆ ئەوانەی هێشتا خوێندنەوە نازانن.', 'لمن لا يقرأ بعد.', 'For children who cannot read yet.'])}</span></button>
    </div>
  )
}

export function Tiles({ sets, onDone }: { sets: string[][]; onDone: (stars: number) => void }) {
  const { t } = useT()
  const alive = useAlive()
  const [all] = useState(() => sets.map((tiles) => ({ tiles, mix: shuffle(tiles.map((_, k) => k)) })))
  const [i, setI] = useState(0)
  const [used, setUsed] = useState<number[]>([])
  const [miss, setMiss] = useState(0)
  const [bad, setBad] = useState(-1)
  const { tiles, mix } = all[i]
  const press = (k: number) => {
    if (used.includes(k) || used.length === tiles.length) return
    // Two tiles with the same words are interchangeable.
    if (tiles[k] !== tiles[used.length]) { play('bad'); setMiss(miss + 1); setBad(k); setTimeout(() => alive.current && setBad(-1), 400); return }
    const u = [...used, k]
    setUsed(u); play('move')
    if (u.length < tiles.length) return
    play('good')
    setTimeout(() => {
      if (!alive.current) return
      if (i + 1 < all.length) { setI(i + 1); setUsed([]) } else onDone(starsFor(miss, Math.ceil(all.length / 3), all.length + 1))
    }, 1300)
  }
  return (
    <div className="mt-5 text-center">
      <div className="mb-4 flex gap-1">{all.map((_, k) => <span key={k} className={`h-3 flex-1 rounded-full ${k < i ? 'bg-leaf' : k === i ? 'bg-sun' : 'bg-line'}`} />)}</div>
      <p lang="ar" dir="rtl" className="arabic panel flex min-h-28 flex-wrap content-center items-center justify-center gap-x-2 px-4 pt-2 pb-5 text-[1.7rem]" aria-live="polite">{used.map((_, k) => <span key={k}>{tiles[k]}</span>)}</p>
      <div className="mt-5 flex flex-wrap justify-center gap-3" lang="ar" dir="rtl">{mix.map((k) => <button key={`${i}-${k}`} data-tile-no={k} disabled={used.includes(k)} onClick={() => press(k)} className={`option arabic !min-h-16 px-4 !pt-0 !pb-3 !text-[1.7rem] ${bad === k ? 'wrong' : ''} ${used.includes(k) ? '!opacity-15' : ''}`}>{tiles[k]}</button>)}</div>
      <p className="mt-5 text-soft">{t(['بە ڕیز دەست لە وشەکان بدە.', 'المس الكلمات بالترتيب.', 'Tap the words in order.'])}</p>
    </div>
  )
}

function Adult({ s, onDone }: { s: Surah; onDone: (stars: number) => void }) {
  const { t, n } = useT()
  const [ask] = useState(() => [between(6, 9), between(6, 9)])
  const [v, setV] = useState('')
  const answer = +v.replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d))).replace(/[۰-۹]/g, (d) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)))
  if (answer !== ask[0] * ask[1]) return (
    <div className="panel mx-auto mt-5 max-w-sm p-6 text-center">
      <label htmlFor="adult" className="font-kufi font-bold">{t(['ئامێرەکە بدە بە گەورەیەک. با ئەو ئەمە بنووسێت:', 'أعطِ الجهاز لشخص كبير ليكتب الناتج:', 'Give the device to a grown-up to solve this:'])}<span dir="ltr" className="my-3 block text-3xl">{n(ask[0])} × {n(ask[1])}</span></label>
      <input id="adult" inputMode="numeric" autoComplete="off" maxLength={2} value={v} onChange={(e) => setV(e.target.value)} dir="ltr" className="h-16 w-full min-w-0 rounded-2xl bg-paper text-center font-kufi text-3xl ring-2 ring-ink ring-inset" />
    </div>
  )
  return (
    <div className="mt-5">
      <p className="text-center font-kufi font-bold">{t(['با منداڵەکە لەبەر بیخوێنێت و تۆ سەیری دەقەکە بکە.', 'دع الطفل يقرأ من حفظه وأنت تتابع النص.', 'Let the child recite from memory while you follow the text.'])}</p>
      <div className="panel arabic mt-3 p-4 text-center text-2xl" lang="ar" dir="rtl"><p>{BASMALA}</p><p className="mt-1">{s.v.map((x, i) => <span key={i}>{x} <span className="text-[#0f766e]">{ayahMark(i + 1)}</span> </span>)}</p></div>
      <div className="mt-5 grid gap-3">
        <button className="btn" data-grade="3" onClick={() => onDone(3)}>{t(['بێ هەڵە خوێندی', 'قرأها بلا خطأ', 'No mistakes'])}</button>
        <button className="btn btn-sun" onClick={() => onDone(2)}>{t(['یەک دوو هەڵەی هەبوو', 'أخطأ مرة أو مرتين', 'One or two mistakes'])}</button>
        <button className="btn btn-plain" onClick={() => { setV('') }}>{t(['هێشتا پێویستی بە ڕاهێنانە', 'يحتاج إلى مزيد من التدريب', 'Needs more practice'])}</button>
      </div>
    </div>
  )
}
