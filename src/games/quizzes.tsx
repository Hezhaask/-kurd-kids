import type { ReactNode } from 'react'
import { ALPHABET, RIDDLES, WORDS } from '../data/words'
import { QUIZ } from '../data/quiz'
import { COLORS, SHAPES, Shape, TRICKY } from '../art/shapes'
import { SIGN, makePattern, makeSequence, makeSum, sumOptions, withAnswer, type Op } from '../engine/math'
import { between, choose, letters, numberOptions, range, sample, shuffle, type Age } from '../lib/util'
import { Quiz, type MakeRounds, type Round } from './Quiz'
import type { GameProps } from './types'

const COUNT = [6, 8, 10]
const Big = ({ children }: { children: ReactNode }) => <span className="font-kufi text-4xl font-extrabold leading-relaxed sm:text-5xl">{children}</span>
const Pic = ({ e }: { e: string }) => <span className="text-7xl leading-none">{e}</span>
const Ask = ({ children }: { children: ReactNode }) => <p className="font-kufi text-lg font-bold leading-loose sm:text-xl">{children}</p>
const quiz = (make: MakeRounds) => (p: GameProps) => <Quiz {...p} make={make} />

/* ---------- general knowledge ---------- */
const facts = (topic: keyof typeof QUIZ) => quiz((age, { t, lang }) => {
  const own = shuffle(QUIZ[topic].filter((q) => q.lv === age))
  // Older children also meet a few easier questions; little ones never get harder ones.
  const extra = shuffle(QUIZ[topic].filter((q) => q.lv < age))
  return [...own, ...extra].slice(0, COUNT[age]).map((q): Round => {
    const { options, answer } = withAnswer(q.o[0], q.o.slice(1))
    const pics = q.o.every((o) => o[0] === o[2] && /\p{Extended_Pictographic}/u.test(o[0]))
    return { prompt: <><Pic e={q.e} /><Ask>{t(q.q)}</Ask></>, options: options.map((o) => t(o)), answer, why: q.why && t(q.why), big: pics && lang !== undefined }
  })
})
export const Animals = facts('animals'), Nature = facts('nature'), Geo = facts('geo'), Science = facts('science'), Islam = facts('islam')

export const Colors = quiz((age, { t }) => range(COUNT[age]).map((i): Round => {
  const n = age ? 4 : 3
  if (i % 2 === 0) {
    const [c, ...rest] = sample(COLORS, n)
    const { options, answer } = withAnswer(c, rest)
    return { prompt: <Ask>{t(['کامیان ڕەنگی ئەمەیە؟', 'أين هذا اللون؟', 'Find this color'])}<br /><Big>{t(c.name)}</Big></Ask>, options: options.map((o) => <Shape d={SHAPES[0].d} fill={o.hex} size={70} />), answer, big: true }
  }
  const [s, ...rest] = sample(SHAPES, n)
  const { options, answer } = withAnswer(s, rest)
  if (age === 2) {
    const [c] = sample(COLORS, 1)
    return { prompt: <><Shape d={s.d} fill={c.hex} size={110} /><Ask>{t(['ناوی ئەم شێوەیە چییە؟', 'ما اسم هذا الشكل؟', 'What is this shape called?'])}</Ask></>, options: options.map((o) => t(o.name)), answer }
  }
  return { prompt: <Ask>{t(['ئەم شێوەیە بدۆزەرەوە', 'ابحث عن هذا الشكل', 'Find this shape'])}<br /><Big>{t(s.name)}</Big></Ask>, options: options.map((o) => <Shape d={o.d} fill="#0369a1" size={70} />), answer, big: true }
}))

/* ---------- thinking ---------- */
export const Shapes = quiz((age) => range(COUNT[age]).map((i): Round => {
  const pool = age === 2 ? TRICKY : SHAPES.map((s) => s.d)
  // For older children the choices include the look-alike partner, never a rotated copy.
  let picks = sample(pool, age ? 4 : 3)
  if (age === 2) { const k = between(0, 3) * 2; picks = [pool[k], pool[k + 1], ...sample(pool.filter((_, j) => j !== k && j !== k + 1), 2)] }
  const [a, ...rest] = picks
  const { options, answer } = withAnswer(a, rest)
  return { prompt: <Shape d={a} fill="#1f2937" size={130} />, options: options.map((d, k) => <Shape d={d} fill={COLORS[(k + i) % 8].hex} size={72} />), answer, big: true }
}))

export const Pattern = quiz((age, { t }) => range(COUNT[age]).map((i): Round => {
  const { shown, next } = makePattern(age)
  const cols = sample(COLORS, 3), shp = sample(SHAPES, 3), emo = sample(WORDS.filter((w) => w.g === 'food' || w.g === 'animal'), 3)
  const draw = (k: number, size: number) => i % 2 ? <span style={{ fontSize: size * 0.85 }} className="leading-none">{emo[k].e}</span> : <Shape d={shp[k].d} fill={cols[k].hex} size={size} />
  const { options, answer } = withAnswer(next, [0, 1, 2].filter((k) => k !== next))
  return {
    prompt: <><div className="flex flex-wrap items-center justify-center gap-2">{shown.map((k, j) => <span key={j}>{draw(k, 42)}</span>)}<span className="grid size-12 place-items-center rounded-xl border-4 border-dashed border-soft font-kufi text-xl font-extrabold">؟</span></div><Ask>{t(['دواتر چی دێت؟', 'ماذا يأتي بعد ذلك؟', 'What comes next?'])}</Ask></>,
    options: options.map((k) => draw(k, 58)), answer, big: true,
  }
}))

export const Sequence = quiz((age, { n }) => range(COUNT[age]).map((): Round => {
  const { row, hole } = makeSequence(age)
  const opts = numberOptions(row[hole], age ? 4 : 3, age === 2 ? 8 : 4)
  return {
    prompt: <div dir="ltr" className="flex flex-wrap justify-center gap-2">{row.map((v, i) => <span key={i} className={`grid min-w-14 place-items-center rounded-2xl px-2 py-3 font-kufi text-2xl font-extrabold ${i === hole ? 'bg-sun' : 'bg-sky-100'}`}>{i === hole ? '؟' : n(v)}</span>)}</div>,
    options: opts.map((v) => <Big>{n(v)}</Big>), answer: opts.indexOf(row[hole]),
  }
}))

const GROUPS = { animal: ['ئاژەڵ', 'حيوانات', 'Animals'], food: ['خواردن', 'طعام', 'Food'], body: ['بەشەکانی لەش', 'أجزاء الجسم', 'Parts of the body'] } as const
/** Finer groups for older children: [three or more that belong, ones that do not, reason]. */
const FINE: [string[], string[], readonly [string, string, string]][] = [
  [['🦅', '🦋', '🐝', '✈️'], ['🐢', '🐎', '🐘'], ['ئەوانی تر دەفڕن.', 'البقية تطير.', 'The others can fly.']],
  [['🐄', '🐐', '🐑', '🐈'], ['🐟', '🦅', '🐍'], ['ئەوانی تر شیردەرن.', 'البقية من الثدييات.', 'The others are mammals.']],
  [['🍎', '🍇', '🍐', '🍌'], ['🥚', '🍞', '🧀'], ['ئەوانی تر میوەن.', 'البقية فواكه.', 'The others are fruit.']],
  [['🚗', '🚲', '✈️', '🚌'], ['🪑', '🔑', '⏰'], ['ئەوانی تر بۆ گەشتکردنن.', 'البقية وسائل نقل.', 'You can travel in the others.']],
  [['❄️', '⛄', '🧊'], ['🔥', '🌞', '♨️'], ['ئەوانی تر ساردن.', 'البقية باردة.', 'The others are cold.']],
  [['📖', '✏️', '📏', '🎒'], ['🍯', '👃', '🐜'], ['ئەوانی تر بۆ قوتابخانەن.', 'البقية للمدرسة.', 'The others are for school.']],
  [['🥁', '🎻', '🪈', '🎺'], ['📖', '⚽', '🔑'], ['ئەوانی تر ئامێری مۆسیقان.', 'البقية آلات موسيقية.', 'The others are musical instruments.']],
  [['🌧️', '☁️', '⚡', '🌈'], ['🚪', '🐇', '🍉'], ['ئەوانی تر لە ئاسماندا دەبینرێن.', 'البقية تُرى في السماء.', 'You see the others in the sky.']],
]
const SUMS: [string[], string, (n: (v: string) => string) => readonly [string, string, string]][] = [
  [['٢', '٤', '٨', '٦', '١٠'], '٧', () => ['ئەوانی تر ژمارەی جووتن.', 'البقية أعداد زوجية.', 'The others are even numbers.']],
  [['٥', '١٠', '١٥', '٢٠'], '١٢', () => ['ئەوانی تر بەسەر ٥دا دابەش دەبن.', 'البقية تقبل القسمة على ٥.', 'The others divide by 5.']],
  [['٣', '٦', '٩', '١٥'], '١٠', () => ['ئەوانی تر بەسەر ٣دا دابەش دەبن.', 'البقية تقبل القسمة على ٣.', 'The others divide by 3.']],
]
export const Logic = quiz((age, { t, n, lang }) => {
  const west = (s: string) => lang === 'en' ? s.replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d))) : s
  const fine = shuffle(FINE)
  const nums = shuffle(SUMS)
  return range(age === 0 ? 6 : 8).map((i): Round => {
    if (age === 0) {
      const [a, b] = sample(Object.keys(GROUPS) as (keyof typeof GROUPS)[], 2)
      const { options, answer } = withAnswer(choose(WORDS.filter((w) => w.g === b)).e, sample(WORDS.filter((w) => w.g === a), 3).map((w) => w.e))
      return { prompt: <Ask>{t(['کامیان جیاوازە؟', 'أيها مختلف؟', 'Which one is different?'])}</Ask>, options, answer, big: true, }
    }
    const useNum = age === 2 && i % 3 === 2 && nums.length > 0
    if (useNum) {
      const [same, odd, why] = nums[Math.floor(i / 3) % nums.length]
      const { options, answer } = withAnswer(odd, sample(same, 3))
      return { prompt: <Ask>{t(['کامیان لەگەڵ ئەوانی تر ناگونجێت؟', 'أيها لا ينتمي؟', 'Which one doesn’t belong?'])}</Ask>, options: options.map((o) => west(o)), answer, why: t(why(n)), big: true }
    }
    const [same, odd, why] = fine[i % fine.length]
    const { options, answer } = withAnswer(choose(odd), sample(same, 3))
    return { prompt: <Ask>{t(['کامیان لەگەڵ ئەوانی تر ناگونجێت؟', 'أيها لا ينتمي؟', 'Which one doesn’t belong?'])}</Ask>, options, answer, why: t(why), big: true }
  })
})

/* ---------- Kurdish language ---------- */
export const LetterPic = quiz((age, { t }) => {
  const starts = [...new Set(WORDS.map((w) => letters(w.w)[0]))]
  return sample(starts, COUNT[age]).map((l): Round => {
    const w = choose(WORDS.filter((x) => letters(x.w)[0] === l))
    const { options, answer } = withAnswer(w, sample(WORDS.filter((x) => letters(x.w)[0] !== l), age ? 3 : 2))
    return {
      prompt: <><span className="font-kufi text-8xl font-extrabold leading-snug text-[#15803d]">{l}</span><Ask>{t(['کام وێنە بەم پیتە دەست پێ دەکات؟', 'أي صورة تبدأ اسمها الكردي بهذا الحرف؟', 'Which Kurdish word starts with this letter?'])}</Ask></>,
      options: options.map((o) => <span className="grid justify-items-center gap-2"><span>{o.e}</span>{age < 2 && <span className="text-base">{o.w}</span>}</span>), answer, big: true,
    }
  })
})

const LETTERS = ALPHABET.map((a) => a.l)
/** Letters that are easy to mix up; shown together to the oldest children. */
const NEAR = [['ر', 'ڕ'], ['ل', 'ڵ'], ['و', 'ۆ', 'وو'], ['ی', 'ێ'], ['ج', 'چ'], ['ز', 'ژ'], ['س', 'ش'], ['ک', 'گ'], ['ف', 'ڤ'], ['ب', 'پ'], ['ا', 'ە'], ['ح', 'خ', 'ه']]
export const Missing = quiz((age) => sample(WORDS.filter((w) => letters(w.w).length >= 3 && letters(w.w).length <= [4, 6, 9][age]), COUNT[age]).map((w): Round => {
  const ls = letters(w.w)
  const hole = between(0, ls.length - 1)
  const near = age ? (NEAR.find((g) => g.includes(ls[hole])) ?? []).filter((x) => x !== ls[hole]) : []
  const rest = sample(LETTERS.filter((x) => x !== ls[hole] && !near.includes(x)), 3)
  // A look-alike letter must not turn the word into another right answer: the picture decides.
  const { options, answer } = withAnswer(ls[hole], [...near, ...rest].slice(0, age ? 3 : 2))
  return {
    prompt: <><Pic e={w.e} /><div className="flex flex-wrap justify-center gap-1.5" dir="rtl">{ls.map((l, i) => <span key={i} className={`grid h-14 min-w-12 place-items-center rounded-xl px-2 font-kufi text-2xl font-extrabold ${i === hole ? 'bg-sun' : 'bg-green-100'}`}>{i === hole ? '؟' : l}</span>)}</div></>,
    options: options.map((o) => <Big>{o}</Big>), answer,
  }
}))

export const Riddles = quiz((age, { t, lang }) => sample(RIDDLES.filter((r) => r.lv <= age), Math.min(COUNT[age], RIDDLES.filter((r) => r.lv <= age).length)).map((r): Round => {
  const w = WORDS.find((x) => x.w === r.a)!
  const { options, answer } = withAnswer(w, sample(WORDS.filter((x) => x !== w && x.g !== w.g).concat(WORDS.filter((x) => x !== w && x.g === w.g)), 3))
  return {
    prompt: <><p lang="ckb" dir="rtl" className="font-kufi text-xl font-bold leading-loose">«{r.q}»</p><Ask>{t(['من چیم؟', 'من أنا؟', 'What am I?'])}</Ask></>,
    options: options.map((o) => <span className="grid justify-items-center gap-1"><span className="text-5xl leading-tight">{o.e}</span>{o.w}{lang !== 'ckb' && <small className="font-sans text-soft">{lang === 'ar' ? o.ar : o.en}</small>}</span>), answer,
  }
}))

export const Vocab = quiz((age, { t, lang }) => sample(WORDS, COUNT[age]).map((w, i): Round => {
  const near = WORDS.filter((x) => x !== w && x.g === w.g)
  const { options, answer } = withAnswer(w, sample(age ? near : WORDS.filter((x) => x.g !== w.g), age ? 3 : 2))
  if (age === 2 && i % 2) return { prompt: <Pic e={w.e} />, options: options.map((o) => o.w), answer }
  return { prompt: <><Big>{w.w}</Big>{lang !== 'ckb' && <Ask>{t(['', 'أي صورة هي؟', 'Which picture is it?'])}</Ask>}{age === 0 && <Ask>{t(['لەگەڵ گەورەیەک بیخوێنەرەوە.', 'اقرأها مع شخص كبير.', 'Read it with a grown-up.'])}</Ask>}</>, options: options.map((o) => o.e), answer, big: true }
}))

/* ---------- math ---------- */
const Things = ({ n, e }: { n: number; e: string }) => <span className="flex max-w-44 flex-wrap justify-center gap-1 text-3xl leading-tight">{range(n).map((i) => <span key={i}>{e}</span>)}</span>
const THING = ['🍎', '🍇', '🥚', '🌹', '⭐', '🐟', '🍊']
const sums = (op: Op) => quiz((age, { n }) => range(COUNT[age]).map((): Round => {
  const s = makeSum(op, age)
  const opts = sumOptions(s, age)
  const e = choose(THING)
  let help: ReactNode = null
  if (age === 0 && op === 'add') help = <div className="flex items-center gap-4"><Things n={s.a} e={e} /><b className="text-3xl">+</b><Things n={s.b} e={e} /></div>
  if (age === 0 && op === 'sub') help = <span className="flex flex-wrap justify-center gap-1 text-3xl">{range(s.a).map((i) => <span key={i} className={i >= s.answer ? 'opacity-25 grayscale' : ''}>{e}</span>)}</span>
  if (op === 'mul' && s.a <= 5 && s.b <= 10 && age < 2) help = <div className="flex flex-wrap justify-center gap-2">{range(s.a).map((i) => <span key={i} className="flex max-w-24 flex-wrap justify-center rounded-xl bg-amber-100 p-1.5 text-base leading-tight">{range(s.b).map((k) => <span key={k}>{e}</span>)}</span>)}</div>
  if (op === 'div' && age < 2) help = <div className="grid justify-items-center gap-2"><span className="flex max-w-72 flex-wrap justify-center gap-0.5 text-xl leading-tight">{range(s.a).map((i) => <span key={i}>{e}</span>)}</span><span className="text-3xl">{range(s.b).map((i) => <span key={i}>🧺</span>)}</span></div>
  return { prompt: <>{help}<span dir="ltr"><Big>{n(s.a)} {SIGN[op]} {n(s.b)} = ؟</Big></span></>, options: opts.map((v) => <Big>{n(v)}</Big>), answer: opts.indexOf(s.answer) }
}))
export const Add = sums('add'), Sub = sums('sub'), Mul = sums('mul'), Div = sums('div')

export const Counting = quiz((age: Age, { n, t }) => range(COUNT[age]).map((i): Round => {
  const [e, other] = sample(THING, 2)
  const [lo, hi] = [[1, 6], [6, 14], [10, 20]][age]
  const v = between(lo, hi)
  const extra = age === 2 ? between(4, 9) : 0
  const mix = shuffle([...range(v).map(() => e), ...range(extra).map(() => other)])
  const opts = numberOptions(v, age ? 4 : 3, 2)
  return {
    prompt: <><div className="flex max-w-80 flex-wrap justify-center gap-2 text-4xl leading-tight" key={i}>{mix.map((x, k) => <span key={k} style={{ transform: `translateY(${(k * 7) % 9 - 4}px) rotate(${(k * 37) % 30 - 15}deg)` }}>{x}</span>)}</div>{age === 2 && <Ask>{t(['چەند دانە لەمە هەیە؟', 'كم واحدًا من هذا؟', 'How many of these?'])} <span className="text-3xl">{e}</span></Ask>}</>,
    options: opts.map((x) => <Big>{n(x)}</Big>), answer: opts.indexOf(v),
  }
}))
