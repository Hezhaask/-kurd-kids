import { Component, Suspense, useEffect, useState, type ReactNode } from 'react'
import { ArrowLeft, ArrowRight, CircleHelp, Volume2, VolumeX } from 'lucide-react'
import { catById, gameById, type Game } from '../data/games'
import { AGES, UI, useT, type Tri } from '../lib/i18n'
import { addTime, finishGame, getState, markPlayed, minutesLeft, setState, useProfile, useStore, type Reward } from '../lib/store'
import { BADGES, dailyGames } from '../lib/rewards'
import { play } from '../lib/sound'
import { go } from '../lib/router'
import { dayKey } from '../lib/util'
import { GameArt } from '../art/gameArt'
import { Qaspa } from '../art/animals'
import { Band } from '../art/scene'
import { Coin, Confetti, Modal, Stars } from '../components/ui'
import { REGISTRY } from '../games/registry'

const TXT = {
  real: ['یارییەکی کۆنی کوردەوارییە', 'لعبة تراثية كردية', 'A traditional Kurdish game'],
  modern: ['دەربارەی ئەم یارییە', 'عن هذه اللعبة', 'About this game'],
  rest: ['کاتی پشوودانە!', 'حان وقت الراحة!', 'Time for a break!'],
  restText: ['کاتی یاریکردنی ئەمڕۆ تەواو بوو. بڕۆ دەرەوە یاری بکە، یان کتێبێک بخوێنەرەوە. بەیانی دەتبینینەوە!', 'انتهى وقت اللعب لليوم. العب في الخارج أو اقرأ كتابًا. نراك غدًا!', 'That’s all the playing time for today. Go outside or read a book. See you tomorrow!'],
  great: ['دەستخۆش!', 'أحسنت!', 'Well done!'],
  good: ['زۆر باشە!', 'جيد جدًا!', 'Very good!'],
  try: ['هەوڵێکی جوان بوو!', 'محاولة جميلة!', 'Good try!'],
  badge: ['مەدالیای نوێ', 'وسام جديد', 'New badge'],
  bonus: ['ئاڵنگاریی ئەمڕۆت تەواو کرد!', 'أكملت تحدي اليوم!', 'You finished today’s challenge!'],
  level: ['گەیشتیتە ئاستی', 'وصلت إلى المستوى', 'You reached level'],
  crash: ['ئەم یارییە کێشەیەکی تێکەوت. دووبارە بیکەرەوە.', 'حدثت مشكلة في اللعبة. أعد فتحها.', 'This game ran into a problem. Open it again.'],
  older: ['ئەم یارییە بۆ منداڵی گەورەتر گونجاوترە، بەڵام دەتوانیت تاقی بکەیتەوە.', 'هذه اللعبة أنسب لمن هم أكبر، لكن يمكنك تجربتها.', 'This one suits older children, but you can try it.'],
} satisfies Record<string, Tri>

class Guard extends Component<{ children: ReactNode; msg: string }, { bad: boolean }> {
  state = { bad: false }
  static getDerivedStateFromError() { return { bad: true } }
  render() { return this.state.bad ? <p role="alert" className="panel p-6 text-center text-lg">{this.props.msg}</p> : this.props.children }
}

export function Play({ id }: { id: string }) {
  const game = gameById(id)
  if (!game) { go('games'); return null }
  return <Player key={id} game={game} />
}

function Player({ game }: { game: Game }) {
  const { t, n, lang } = useT()
  const p = useProfile()!
  const sound = useStore((s) => s.sound)
  const left = useStore((s) => minutesLeft(s, p))
  const [stage, setStage] = useState<'intro' | 'play' | 'end'>('intro')
  const [run, setRun] = useState(0)
  const [reward, setReward] = useState<Reward | null>(null)
  const [help, setHelp] = useState(false)
  const cat = catById(game.cat)
  const Run = REGISTRY[game.id]
  const Back = lang === 'en' ? ArrowLeft : ArrowRight

  useEffect(() => { scrollTo(0, 0) }, [stage])
  useEffect(() => {
    if (stage !== 'play') return
    let last = Date.now()
    const tick = () => {
      const now = Date.now()
      // Long gaps mean the phone slept; they are not playing time.
      const s = Math.min(15, Math.round((now - last) / 1000))
      last = now
      if (document.visibilityState === 'visible' && s > 0) addTime(game.cat, s)
    }
    const h = setInterval(tick, 5000)
    return () => { clearInterval(h); tick() }
  }, [stage, game.cat])

  const start = () => { play('tap'); markPlayed(game.id); setRun(run + 1); setReward(null); setStage('play') }
  const finish = (stars: number, bonus = 0) => {
    const r = finishGame(game.id, Math.max(1, Math.min(3, stars)), bonus)
    setReward(r); setStage('end')
    play('win')
    if (r.coins) setTimeout(() => play('coin'), 900)
  }
  const daily = dailyGames(dayKey(), p.age)
  const doneToday = getState().profiles.find((x) => x.id === p.id)?.days[dayKey()]?.daily ?? []
  const nextDaily = daily.find((g) => !doneToday.includes(g) && g !== game.id)

  if (left <= 0 && stage !== 'play') return (
    <main className="page grid min-h-dvh place-items-center content-center gap-4 text-center">
      <Qaspa size={190} /><h1 className="text-3xl">{t(TXT.rest)}</h1><p className="max-w-sm text-lg">{t(TXT.restText)}</p>
      <a href="#/" className="btn">{t(UI.home)}</a>
    </main>
  )

  const how = <ul className="grid gap-3 text-start text-lg leading-loose">{game.how.map((h, i) => <li key={i} className="flex gap-3"><i className="mt-3 block size-3 shrink-0 rotate-45" style={{ background: cat.color }} />{t(h)}</li>)}</ul>

  return (
    <>
      <header className="sticky top-0 z-30 pt-[env(safe-area-inset-top)]" style={{ background: cat.color, color: cat.ink }}>
        <div className="mx-auto flex h-16 max-w-5xl items-center gap-1 px-3">
          <a className="icon-btn" href={`#/cat/${game.cat}`} aria-label={t(UI.back)}><Back strokeWidth={3} /></a>
          <h1 className="me-auto truncate text-lg sm:text-xl">{t(game.title)}</h1>
          {stage === 'play' && <button className="icon-btn" onClick={() => setHelp(true)} aria-label={t(UI.how)}><CircleHelp /></button>}
          <button className="icon-btn" aria-pressed={sound} aria-label={t(sound ? UI.soundOn : UI.soundOff)} onClick={() => setState({ sound: !sound })}>{sound ? <Volume2 /> : <VolumeX />}</button>
        </div>
      </header>
      <main className="page">
        {stage === 'intro' && (
          <div className="mx-auto max-w-xl">
            <div className="teeth-b rounded-3xl px-6 pb-10 pt-6" style={{ background: cat.color }}><GameArt id={game.id} className="mx-auto h-44 w-full" /></div>
            <div className="mt-4 px-1">
              {how}
              {game.from > p.age && <p className="mt-4 text-soft">{t(TXT.older)}</p>}
              <button className="btn my-6 w-full text-xl" style={{ minHeight: 68 }} onClick={start} data-start>{t(UI.start)}</button>
              {game.origin && (
                <aside className="overflow-hidden rounded-2xl bg-white ring-2 ring-line ring-inset">
                  {game.origin.traditional && <Band className="block" />}
                  <div className="p-4"><h2 className="text-base">{t(game.origin.traditional ? TXT.real : TXT.modern)}</h2><p className="mt-1 text-soft">{t(game.origin.text)}</p></div>
                </aside>
              )}
            </div>
          </div>
        )}
        {stage !== 'intro' && (
          <Guard key={run} msg={t(TXT.crash)}>
            <Suspense fallback={<div className="grid place-items-center py-16"><Qaspa size={130} mood="think" /></div>}><Run key={run} age={p.age} finish={finish} /></Suspense>
          </Guard>
        )}
      </main>
      {help && <Modal label={t(UI.how)} onClose={() => setHelp(false)}><h2 className="mb-4 text-xl">{t(UI.how)}</h2>{how}<button className="btn mt-6 w-full" onClick={() => setHelp(false)}>{t(UI.close)}</button></Modal>}
      {stage === 'end' && reward && (
        <>
          <Modal label={t(TXT.great)}>
            <Qaspa size={128} wave cheer={reward.stars > 1} className="mx-auto mt-4" />
            <h2 className="text-3xl">{t(reward.stars === 3 ? TXT.great : reward.stars === 2 ? TXT.good : TXT.try)}</h2>
            <div className="my-2 flex justify-center gap-1" data-result={reward.stars}>
              {[1, 2, 3].map((i) => <span key={i} style={{ animation: `stamp .4s ${0.25 * i}s backwards` }}><svg width="62" height="62" viewBox="0 0 100 100" aria-hidden="true"><path d="M50 8l13 27 30 4-22 21 6 30-27-15-27 15 6-30L7 39l30-4Z" fill={i <= reward.stars ? '#facc15' : '#ece7d5'} stroke={i <= reward.stars ? '#b98a06' : '#d8d0b4'} strokeWidth="5" strokeLinejoin="round" /></svg></span>)}
            </div>
            <span className="sr-only"><Stars n={reward.stars} /></span>
            <p className="flex items-center justify-center gap-5 font-kufi text-lg font-bold">
              {reward.coins > 0 && <span className="inline-flex items-center gap-1"><Coin size={26} />+{n(reward.coins)}</span>}
              <span>+{n(reward.xp)} {t(UI.xp)}</span>
            </p>
            {reward.level && <p className="mt-2 font-kufi font-bold text-[#15803d]">{t(TXT.level)} {n(reward.level)}</p>}
            {reward.dailyBonus && <p className="mt-2 font-kufi font-bold text-[#b45309]">{t(TXT.bonus)}</p>}
            {reward.badges.map((b) => { const x = BADGES.find((y) => y.id === b)!; return <p key={b} className="mt-3 rounded-2xl bg-amber-100 p-2 font-bold"><span className="text-2xl">{x.icon}</span> {t(TXT.badge)}: {t(x.name)}</p> })}
            <div className="mt-5 grid gap-3">
              <button className="btn" onClick={start}>{t(UI.again)}</button>
              <button className="btn btn-plain" onClick={() => go(nextDaily && daily.includes(game.id) ? `play/${nextDaily}` : `cat/${game.cat}`)}>{t(UI.more)}</button>
            </div>
          </Modal>
          {reward.stars > 1 && <Confetti />}
        </>
      )}
      {stage === 'intro' && <p className="sr-only">{t(AGES[game.from].range)}</p>}
    </>
  )
}
