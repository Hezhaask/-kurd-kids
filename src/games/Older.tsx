import { useState } from 'react'
import { useT, type Tri } from '../lib/i18n'
import { play } from '../lib/sound'
import { between, choose, numberOptions, sample, shuffle } from '../lib/util'
import { STORIES } from '../data/stories'
import { GRAMMAR } from '../data/grammar'
import { withAnswer } from '../engine/math'
import { Quiz, type Round } from './Quiz'
import type { GameProps } from './types'

/* Games made for children of 9 to 11. Stories and grammar are always in Kurdish: they teach the language. */
let lastStory = -1
export function Story({ age, finish }: GameProps) {
  const { t } = useT()
  const [s] = useState(() => { const i = choose(STORIES.map((_, k) => k).filter((k) => k !== lastStory)); lastStory = i; return STORIES[i] })
  const [ready, setReady] = useState(false)
  if (!ready) return (
    <article className="mx-auto max-w-xl" lang="ckb" dir="rtl">
      <div className="panel p-5 sm:p-7"><p className="text-center text-6xl" aria-hidden="true">{s.e}</p><h2 className="mb-3 mt-2 text-center text-2xl">{s.title}</h2>{s.text.map((x) => <p key={x} className="mb-3 text-lg leading-[2.1]">{x}</p>)}</div>
      <button className="btn mt-5 w-full" data-read onClick={() => { play('tap'); setReady(true); scrollTo(0, 0) }}>{t(['خوێندمەوە، پرسیارەکانم بدە', 'قرأتها، هات الأسئلة', 'I read it, ask me'])}</button>
    </article>
  )
  return (
    <>
      <Quiz age={age} finish={finish} make={() => shuffle(s.q).map((q): Round => { const { options, answer } = withAnswer(q.o[0], q.o.slice(1)); return { prompt: <p lang="ckb" dir="rtl" className="font-kufi text-xl font-bold leading-loose">{q.q}</p>, options, answer, why: q.why } })} />
      <details className="mx-auto mt-6 max-w-xl rounded-2xl bg-white p-4 ring-2 ring-line ring-inset" lang="ckb" dir="rtl"><summary className="min-h-8 cursor-pointer font-kufi font-bold">{t(['چیرۆکەکە ببینەوە', 'اقرأ القصة مجددًا', 'Look at the story again'])}</summary>{s.text.map((x) => <p key={x} className="mt-3 leading-loose">{x}</p>)}</details>
    </>
  )
}
export const Grammar = (p: GameProps) => <Quiz {...p} make={(age) => sample(GRAMMAR, [6, 8, 10][age]).map((g): Round => {
  const { options, answer } = withAnswer(g.o[0], g.o.slice(1))
  return { prompt: <p lang="ckb" dir="rtl" className="whitespace-pre-line font-kufi text-xl font-bold leading-loose">{g.q}</p>, options, answer, why: g.why }
})} />

/** Two-step problems with everyday things. calc is shown after the right answer. */
type Problem = { text: Tri; answer: number; calc: string; unit: Tri }
const NONE: Tri = ['', '', ''], DINAR: Tri = ['دینار', 'دينار', 'dinars'], MIN: Tri = ['خولەک', 'دقيقة', 'minutes'], METRE: Tri = ['مەتر', 'متر', 'metres'], DAYS: Tri = ['ڕۆژ', 'أيام', 'days']
export const PROBLEMS: (() => Problem)[] = [
  () => { const a = between(2, 5), b = choose([250, 500, 750]), c = Math.ceil((a * b + 1) / 1000) * 1000; return { text: [`دلێر ${a} دەفتەری کڕی. نرخی هەر دەفتەرێک ${b} دینارە. ${c} دیناری دا. چەندی بۆ دەگەڕێتەوە؟`, `اشترى دلير ${a} دفاتر، سعر الواحد ${b} دينارًا، ودفع ${c} دينار. كم يعود إليه؟`, `Diler buys ${a} notebooks at ${b} dinars each and pays ${c} dinars. How much change does he get?`], answer: c - a * b, calc: `${c} − (${a} × ${b})`, unit: DINAR } },
  () => { const r = between(4, 9), k = between(5, 12), d = between(3, 9); return { text: [`لە باخێکدا ${r} ڕیز دار هەیە و هەر ڕیزێک ${k} داری تێدایە. ${d} داریان وشک بوون. چەند دار ماوەتەوە؟`, `في بستان ${r} صفوف وفي كل صف ${k} شجرة. جفّت ${d} أشجار. كم شجرة بقيت؟`, `An orchard has ${r} rows with ${k} trees in each. ${d} trees dried up. How many are left?`], answer: r * k - d, calc: `(${r} × ${k}) − ${d}`, unit: NONE } },
  () => { const a = between(40, 90), b = between(12, 30), c = between(8, 25); return { text: [`شوانێک ${a} مەڕی هەبوو. ${b} مەڕی تری کڕی و ${c} مەڕی فرۆشت. ئێستا چەند مەڕی هەیە؟`, `كان عند راعٍ ${a} خروفًا، اشترى ${b} وباع ${c}. كم خروفًا عنده الآن؟`, `A shepherd had ${a} sheep. He bought ${b} more and sold ${c}. How many does he have now?`], answer: a + b - c, calc: `${a} + ${b} − ${c}`, unit: NONE } },
  () => { const k = between(4, 8), e = between(3, 7), x = between(2, 6), a = k * e + x; return { text: [`${a} هەنارمان هەیە. ${x} هەنارمان دا بە دراوسێ و ئەوانی ترمان بە یەکسانی بەسەر ${k} منداڵدا دابەش کرد. هەر منداڵێک چەند هەناری بەردەکەوێت؟`, `عندنا ${a} رمانة. أعطينا الجار ${x} وقسمنا الباقي بالتساوي على ${k} أطفال. كم رمانة لكل طفل؟`, `We have ${a} pomegranates. We give ${x} to a neighbour and share the rest equally among ${k} children. How many does each child get?`], answer: e, calc: `(${a} − ${x}) ÷ ${k}`, unit: NONE } },
  () => { const w = between(5, 20), l = w + between(3, 15); return { text: [`باخچەیەکی لاکێشە درێژییەکەی ${l} مەتر و پانییەکەی ${w} مەترە. بۆ دەوروبەری چەند مەتر پەرژین پێویستە؟`, `حديقة مستطيلة طولها ${l} مترًا وعرضها ${w} مترًا. كم مترًا من السياج نحتاج حولها؟`, `A rectangular garden is ${l} metres long and ${w} metres wide. How many metres of fence go around it?`], answer: 2 * (l + w), calc: `2 × (${l} + ${w})`, unit: METRE } },
  () => { const d = between(5, 12), p = between(8, 15); return { text: [`کتێبێک ${d * p} لاپەڕەیە. شیلان ڕۆژانە ${p} لاپەڕە دەخوێنێتەوە. بە چەند ڕۆژ تەواوی دەکات؟`, `كتاب من ${d * p} صفحة. تقرأ شيلان ${p} صفحة كل يوم. في كم يوم تنهيه؟`, `A book has ${d * p} pages. Shilan reads ${p} pages a day. How many days does she need?`], answer: d, calc: `${d * p} ÷ ${p}`, unit: DAYS } },
  () => { const a = between(3, 6), b = choose([35, 40, 45]), c = choose([5, 10]); return { text: [`لە قوتابخانە ${a} وانە هەیە، هەر وانەیەک ${b} خولەکە. لە نێوان هەر دوو وانەدا ${c} خولەک پشوو هەیە. هەمووی پێکەوە چەند خولەک دەخایەنێت؟`, `في المدرسة ${a} دروس، كل درس ${b} دقيقة، وبين كل درسين استراحة ${c} دقائق. كم دقيقة المجموع؟`, `A school day has ${a} lessons of ${b} minutes, with a ${c}-minute break between lessons. How many minutes is that altogether?`], answer: a * b + (a - 1) * c, calc: `(${a} × ${b}) + (${a - 1} × ${c})`, unit: MIN } },
  () => { const q = between(6, 20), a = q * 4; return { text: [`لە قوتابخانەیەکدا ${a} قوتابی هەن. چارەکیان بە پێ دێن و ئەوانی تر بە پاس. چەند قوتابی بە پاس دێن؟`, `في مدرسة ${a} تلميذًا. ربعهم يأتون مشيًا والباقون بالحافلة. كم تلميذًا يأتي بالحافلة؟`, `A school has ${a} pupils. A quarter walk and the rest come by bus. How many come by bus?`], answer: a - q, calc: `${a} − (${a} ÷ 4)`, unit: NONE } },
]
export const WordMath = (p: GameProps) => <Quiz {...p} make={(age, { t, n }) => [...shuffle(PROBLEMS), ...shuffle(PROBLEMS)].slice(0, [5, 6, 8][age]).map((f): Round => {
  const x = f(), step = x.unit === DINAR ? 250 : 1
  const options = step === 1 ? numberOptions(x.answer, 4, Math.max(4, Math.round(x.answer / 8))) : shuffle([x.answer, x.answer + 250, x.answer + 500, x.answer >= 250 ? x.answer - 250 : x.answer + 750])
  const u = t(x.unit)
  return { prompt: <p className="text-lg font-semibold leading-loose">{n(t(x.text))}</p>, options: options.map((v) => <span>{n(v)} {u}</span>), answer: options.indexOf(x.answer), why: `${n(x.calc)} = ${n(x.answer)}` }
})} />
