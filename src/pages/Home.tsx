import { useState } from 'react'
import { Check, Star } from 'lucide-react'
import { Village } from '../components/Village'
import { FaithDay } from '../components/FaithDay'
import { CATEGORIES, GAMES, catById, gameById } from '../data/games'
import { UI, useT, type Tri } from '../lib/i18n'
import { useProfile, totalStars, levelOf, levelStart } from '../lib/store'
import { NICKS, dailyGames } from '../lib/rewards'
import { dayKey } from '../lib/util'
import { play } from '../lib/sound'
import { GameArt } from '../art/gameArt'
import { Qaspa } from '../art/animals'
import { pic } from '../art/pic'
import { Band, Scene } from '../art/scene'
import { GameGrid, PageTitle, Section } from '../components/ui'

const T = {
  hi: ['سڵاو', 'مرحبًا', 'Hello'],
  morning: ['بەیانیت باش', 'صباح الخير', 'Good morning'],
  evening: ['ئێوارەت باش', 'مساء الخير', 'Good evening'],
  ask: ['ئەمڕۆ چی یاری بکەین؟', 'ماذا نلعب اليوم؟', 'What shall we play today?'],
  go: ['بەردەوام بە', 'تابع اللعب', 'Keep playing'],
  popular: ['یارییە کوردەوارییەکان', 'ألعاب كردية', 'Kurdish games'],
  featured: ['بۆ تۆ هەڵمانبژاردووە', 'اخترناها لك', 'Picked for you'],
  village: ['گوندی یارییەکان', 'قرية الألعاب', 'The village of games'],
  faithGames: ['قورئان، نوێژ و سیرە', 'القرآن والصلاة والسيرة', 'Quran, prayer and seerah'],
  all: ['هەمووی', 'الكل', 'See all'],
  daily: ['ئاڵنگاریی ئەمڕۆ', 'تحدي اليوم', 'Today’s challenge'],
  dailyText: ['ئەم سێ یارییە تەواو بکە و ٣٠ سکە ببەرەوە.', 'أكمل هذه الألعاب الثلاث واربح ٣٠ قطعة.', 'Finish these three games and earn 30 coins.'],
  dailyDone: ['هەر سێکیت تەواو کرد! بەیانی سێ یاریی نوێت بۆ دێنین.', 'أكملت الثلاث! غدًا ثلاث ألعاب جديدة.', 'All three done! Three new games tomorrow.'],
  allText: ['بەشێک هەڵبژێرە و دەست پێ بکە.', 'اختر قسمًا وابدأ.', 'Choose a section and start.'],
  squawk: ['من قاسپەم! دەستم لێ بدە', 'أنا قاسبة! المسني', 'I’m Qaspa! Tap me'],
} satisfies Record<string, Tri>

const FEATURED = [['reflex', 'coloring', 'numbers', 'counting'], ['joraben', 'puzzle', 'wordguess', 'challenge'], ['story', 'wordmath', 'grammar', 'sudoku']]

export function DailyList() {
  const { t, n } = useT()
  const p = useProfile()!
  const done = p.days[dayKey()]?.daily ?? []
  return (
    <ol className="grid gap-3 sm:grid-cols-3">
      {dailyGames(dayKey(), p.age).map((id, i) => {
        const g = gameById(id)!
        const ok = done.includes(id)
        return (
          <li key={id}>
            <a href={`#/play/${id}`} className={`flex items-center gap-3 rounded-2xl p-2.5 ring-2 ring-inset ${ok ? 'bg-green-100 ring-green-600' : 'bg-white ring-line'}`}>
              <span className="grid size-16 shrink-0 place-items-center rounded-xl" style={{ background: catById(g.cat).color }}><GameArt id={id} className="w-14" /></span>
              <b className="me-auto font-kufi text-[0.95rem] leading-snug">{t(g.title)}</b>
              <span className={`grid size-9 shrink-0 place-items-center rounded-full font-kufi font-bold ${ok ? 'bg-[#15803d] text-white' : 'bg-line'}`}>{ok ? <Check strokeWidth={4} size={20} /> : n(i + 1)}</span>
            </a>
          </li>
        )
      })}
    </ol>
  )
}

export function Home() {
  const { t, n, lang } = useT()
  const p = useProfile()!
  const [wave, setWave] = useState(0)
  const hour = new Date().getHours()
  const hello = hour >= 4 && hour < 12 ? T.morning : hour >= 17 ? T.evening : T.hi
  const lv = levelOf(p.xp)
  const pct = ((p.xp - levelStart(lv)) / (levelStart(lv + 1) - levelStart(lv))) * 100
  const recent = p.recent.map((id) => gameById(id)!).filter(Boolean)
  const done = p.days[dayKey()]?.daily.length ?? 0
  return (
    <>
      <div className="relative -mx-4 -mt-4 overflow-hidden md:mx-0 md:mt-0 md:rounded-[2rem]">
        <Scene theme={p.theme} className="block h-[230px] w-full sm:h-[290px]" />
        <div className="absolute inset-x-0 top-0 p-3 text-center sm:p-4">
          <div className="mx-auto inline-block rounded-3xl bg-paper px-6 py-1.5 sm:py-2.5">
            <h1 className="text-xl sm:text-2xl">{t(hello)}{lang === 'en' ? ', ' : '، '}{t(NICKS[p.nick])}!</h1>
            <p className="font-kufi font-semibold text-soft">{t(T.ask)}</p>
          </div>
        </div>
        <button className="absolute bottom-1 left-1/2 -translate-x-1/2 rounded-full" aria-label={t(T.squawk)} onClick={() => { setWave(wave + 1); play('mascot') }}><Qaspa key={wave} size={130} wave /></button>
      </div>
      <Band className="-mx-4 block w-[calc(100%+2rem)] md:hidden" />

      <a href="#/progress" className="mt-4 flex items-center gap-4 rounded-2xl bg-white px-4 py-3 ring-2 ring-line ring-inset">
        <span className="font-kufi font-extrabold">{t(UI.level)} {n(lv)}</span>
        <span className="h-4 flex-1 overflow-hidden rounded-full bg-line"><span className="block h-full rounded-full bg-leaf" style={{ width: `${Math.max(4, pct)}%` }} /></span>
        <span className="inline-flex items-center gap-1 font-kufi font-bold"><Star size={20} className="fill-sun text-amber-600" />{n(totalStars(p))}</span>
      </a>

      <Section title={t(catById('faith').name)}>
        <FaithDay />
      </Section>

      <Section title={t(T.village)}><Village theme={p.theme} /></Section>

      <Section title={t(T.faithGames)}><GameGrid games={GAMES.filter((g) => g.cat === 'faith')} /></Section>

      {recent.length > 0 && <Section title={t(T.go)}><GameGrid games={recent.slice(0, 4)} /></Section>}

      <Section title={t(T.popular)} more={<a className="font-kufi font-bold text-[#0369a1] underline underline-offset-4" href="#/cat/kurdish">{t(T.all)}</a>}>
        <GameGrid games={['dama', 'joraben', 'marbles', 'kmemory'].map((x) => gameById(x)!)} />
      </Section>

      <Section title={t(T.daily)}>
        <p className="-mt-3 mb-3 text-soft">{t(done >= 3 ? T.dailyDone : T.dailyText)}</p><DailyList />
      </Section>

      <Section title={t(T.featured)}><GameGrid games={FEATURED[p.age].map((x) => gameById(x)!)} /></Section>
      <footer className="mt-12 flex flex-wrap justify-center gap-x-6 gap-y-2 font-kufi font-semibold text-soft"><a className="underline underline-offset-4" href="#/about">{t(UI.about)}</a><a className="underline underline-offset-4" href="#/parents">{t(UI.parents)}</a></footer>
    </>
  )
}

const LEAD = { faith: 'quran', kurdish: 'dama', brain: 'puzzle', language: 'letters', math: 'counting', knowledge: 'geo', art: 'coloring' }
const HOUSE: Record<string, string> = { math: 'school', language: 'school' }
const Categories = () => {
  const { t } = useT()
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {CATEGORIES.map((c) => (
        <a key={c.id} href={`#/cat/${c.id}`} onClick={() => play('tap')} style={{ background: c.color, color: c.ink }} className={`flex items-center gap-3 overflow-hidden rounded-3xl p-4 active:scale-[.98] ${c.id === 'faith' ? 'sm:col-span-2' : ''}`}>
          <GameArt id={LEAD[c.id]} className={`shrink-0 ${c.id === 'faith' ? 'w-28 sm:w-44' : 'w-28'}`} />
          <span><b className={`block font-kufi font-extrabold leading-relaxed ${c.id === 'faith' ? 'text-xl sm:text-2xl' : 'text-lg'}`}>{t(c.name)}</b><span>{t(c.line)}</span></span>
        </a>
      ))}
    </div>
  )
}

export function Games() {
  const { t } = useT()
  return <><PageTitle title={t(UI.games)} text={t(T.allText)} /><Categories /></>
}
export function CategoryPage({ id }: { id: string }) {
  const { t } = useT()
  const c = CATEGORIES.find((x) => x.id === id) ?? CATEGORIES[0]
  return (
    <>
      <header className="teeth-b mb-6 rounded-3xl px-5 pb-8 pt-4" style={{ background: c.color, color: c.ink }}>
        <div className="flex items-center justify-between gap-3"><div><h1 className="text-2xl sm:text-3xl">{t(c.name)}</h1><p>{t(c.line)}</p></div><img src={pic(`place-${HOUSE[c.id] ?? c.id}`)} alt="" className="w-20 shrink-0 rounded-2xl border-4 border-white min-[360px]:w-32 sm:w-44" /></div>
      </header>
      <GameGrid games={GAMES.filter((g) => g.cat === c.id)} />
    </>
  )
}
export function Daily() {
  const { t } = useT()
  const p = useProfile()!
  const done = (p.days[dayKey()]?.daily.length ?? 0) >= 3
  return <><PageTitle title={t(T.daily)} text={t(done ? T.dailyDone : T.dailyText)}><Qaspa size={92} wave cheer={done} /></PageTitle><FaithDay /><Section title={t(UI.games)}><DailyList /></Section></>
}
