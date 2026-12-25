import { useState } from 'react'
import { Lock } from 'lucide-react'
import { CATEGORIES, GAMES, gameById } from '../data/games'
import { AVATARS, BADGES, NICKS, THEMES, type ShopItem } from '../lib/rewards'
import { UI, useT, type Tri } from '../lib/i18n'
import { buy, levelOf, levelStart, patchProfile, totalStars, useProfile, useStore } from '../lib/store'
import { play } from '../lib/sound'
import { Avatar } from '../art/animals'
import { Scene } from '../art/scene'
import { pic } from '../art/pic'
import { GameArt } from '../art/gameArt'
import { CoinCount, PageTitle, Section, Stars } from '../components/ui'

const T = {
  badges: ['مەدالیاکان', 'الأوسمة', 'Badges'],
  friends: ['هاوڕێکان', 'الأصدقاء', 'Characters'],
  themes: ['دیمەنەکان', 'المناظر', 'Scenes'],
  need: ['سکەی زیاترت پێویستە. یاری بکە و کۆی بکەرەوە!', 'تحتاج إلى قطع أكثر. العب واجمعها!', 'You need more coins. Play to collect them!'],
  got: ['ئێستا هی تۆیە!', 'أصبح لك!', 'It’s yours!'],
  board: ['ڕیزبەندی ئەم ئامێرە', 'ترتيب هذا الجهاز', 'This device’s leaderboard'],
  boardText: ['تەنها نازناوی ئەو منداڵانەیە کە لەم ئامێرەدا یاری دەکەن.', 'ألقاب الأطفال الذين يلعبون على هذا الجهاز فقط.', 'Only nicknames of children who play on this device.'],
  alone: ['دایک و باوک دەتوانن لە بەشی خۆیان یاریزانی تر زیاد بکەن.', 'يمكن للوالدين إضافة لاعبين من قسمهما.', 'Parents can add more players in their section.'],
  none: ['هێشتا یاریت نەکردووە. یەکەم یاری هەڵبژێرە!', 'لم تلعب بعد. اختر أول لعبة!', 'You haven’t played yet. Pick your first game!'],
  next: ['خاڵ ماوە بۆ ئاستی داهاتوو', 'نقطة للمستوى التالي', 'points to the next level'],
  sections: ['بەشەکان', 'الأقسام', 'Sections'],
  mine: ['یارییەکانم', 'ألعابي', 'My games'],
  times: ['جار', 'مرات', 'times'],
} satisfies Record<string, Tri>

export function Prizes() {
  const { t, n } = useT()
  const p = useProfile()!
  const [msg, setMsg] = useState('')
  const use = (item: ShopItem, key: 'avatar' | 'theme') => {
    if (p.owned.includes(item.id)) { play('tap'); patchProfile(p.id, { [key]: item.id }); return }
    if (buy(item.id, item.price)) { play('win'); patchProfile(p.id, { [key]: item.id }); setMsg(`${t(item.name)}: ${t(T.got)}`) } else { play('bad'); setMsg(t(T.need)) }
  }
  const price = (x: ShopItem) => !p.owned.includes(x.id) && <span className="mt-1 inline-flex items-center justify-center gap-0.5 text-xs"><Lock size={12} /><CoinCount v={x.price} size={16} /></span>
  return (
    <>
      <PageTitle title={t(UI.prizes)}><img src={pic('trophy')} alt="" className="ms-auto h-20" /><span className="rounded-2xl bg-paper px-4 py-2 text-xl text-ink"><CoinCount v={p.coins} /></span></PageTitle>
      <p aria-live="polite" className={msg ? 'mb-4 rounded-2xl bg-amber-100 p-3 text-center font-kufi font-bold' : ''}>{msg}</p>
      <a href="#/certificate" className="mb-6 flex items-center gap-4 rounded-3xl bg-amber-100 p-4 ring-2 ring-amber-500 ring-inset"><img src={pic('medal')} alt="" className="h-14" /><span className="flex-1"><b className="block font-kufi text-lg">{t(['بڕوانامەکەم', 'شهادتي', 'My certificate'])}</b><span className="text-soft">{t(['چاپی بکە و هەڵیبواسە!', 'اطبعها وعلّقها!', 'Print it and hang it up!'])}</span></span></a>
      <h2 className="mb-4 text-xl sm:text-2xl">{t(T.friends)}</h2>
      <div className="grid grid-cols-4 gap-3">{AVATARS.map((a) => { const own = p.owned.includes(a.id); return <button key={a.id} data-buy={a.id} aria-pressed={p.avatar === a.id} onClick={() => use(a, 'avatar')} className={`grid justify-items-center rounded-3xl p-2 ${p.avatar === a.id ? 'bg-sun' : 'bg-white ring-2 ring-line ring-inset'}`}><span className={own ? '' : 'opacity-45 grayscale'}><Avatar id={a.id} size={62} /></span><b className="mt-1 font-kufi text-sm">{t(a.name)}</b>{price(a)}</button> })}</div>
      <Section title={t(T.themes)}>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">{THEMES.map((x) => <button key={x.id} data-buy={x.id} aria-pressed={p.theme === x.id} onClick={() => use(x, 'theme')} className={`flex flex-col items-center overflow-hidden rounded-3xl pb-2 ${p.theme === x.id ? 'bg-sun' : 'bg-white ring-2 ring-line ring-inset'}`}><Scene theme={x.id} className={`block h-24 w-full ${p.owned.includes(x.id) ? '' : 'opacity-60'}`} /><b className="mt-2 block font-kufi text-sm">{t(x.name)}</b>{price(x)}</button>)}</div>
      </Section>
      <Section title={t(T.badges)} more={<b className="flex items-center gap-2 font-kufi"><img src={pic('medal')} alt="" className="h-11" />{n(Object.keys(p.badges).length)} / {n(BADGES.length)}</b>}>
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">{BADGES.map((b) => { const on = !!p.badges[b.id]; return <li key={b.id} className={`flex items-center gap-3 rounded-2xl p-3 ${on ? 'bg-amber-100 ring-2 ring-amber-500 ring-inset' : 'bg-white ring-2 ring-line ring-inset'}`}><span className={`text-4xl leading-none ${on ? '' : 'opacity-30 grayscale'}`}>{b.icon}</span><span><b className="block font-kufi text-sm leading-relaxed">{t(b.name)}</b><small className="block leading-snug text-soft">{t(b.how)}</small></span></li> })}</ul>
      </Section>
      <Leaderboard />
    </>
  )
}

function Leaderboard() {
  const { t, n } = useT()
  const profiles = useStore((s) => s.profiles)
  const me = useProfile()!
  const rows = [...profiles].sort((a, b) => b.xp - a.xp)
  return (
    <Section title={t(T.board)}>
      <p className="-mt-3 mb-3 text-soft">{t(T.boardText)} {rows.length < 2 && t(T.alone)}</p>
      <ol className="grid gap-2">{rows.map((p, i) => <li key={p.id} className={`flex items-center gap-3 rounded-2xl p-2.5 pe-4 ${p.id === me.id ? 'bg-sun' : 'bg-white ring-2 ring-line ring-inset'}`}><b className="w-8 text-center font-kufi text-xl">{n(i + 1)}</b><Avatar id={p.avatar} size={46} /><b className="me-auto font-kufi">{t(NICKS[p.nick])}</b><span className="font-kufi font-bold">{n(p.xp)} {t(UI.xp)}</span></li>)}</ol>
    </Section>
  )
}

export function Progress() {
  const { t, n } = useT()
  const p = useProfile()!
  const lv = levelOf(p.xp)
  const from = levelStart(lv), to = levelStart(lv + 1)
  const mine = Object.entries(p.plays).sort((a, b) => b[1] - a[1])
  return (
    <>
      <PageTitle title={t(NICKS[p.nick])} text={`${t(UI.level)} ${n(lv)}`}><Avatar id={p.avatar} size={84} /></PageTitle>
      <div className="panel p-5">
        <div className="h-6 overflow-hidden rounded-full bg-line" role="progressbar" aria-valuenow={p.xp - from} aria-valuemax={to - from} aria-label={t(UI.level)}><div className="h-full rounded-full bg-leaf" style={{ width: `${Math.max(3, ((p.xp - from) / (to - from)) * 100)}%` }} /></div>
        <p className="mt-2 text-center font-kufi font-bold">{n(to - p.xp)} {t(T.next)}</p>
      </div>
      <Section title={t(T.sections)}>
        <div className="grid gap-3 sm:grid-cols-2">{CATEGORIES.map((c) => {
          const all = GAMES.filter((g) => g.cat === c.id)
          const got = all.reduce((s, g) => s + (p.best[g.id] ?? 0), 0)
          return <a key={c.id} href={`#/cat/${c.id}`} className="block rounded-2xl bg-white p-3.5 ring-2 ring-line ring-inset"><span className="flex justify-between gap-2 font-kufi font-bold"><span>{t(c.name)}</span><span>{n(got)} / {n(all.length * 3)} ★</span></span><span className="mt-2 block h-4 overflow-hidden rounded-full bg-line"><span className="block h-full rounded-full" style={{ width: `${(got / (all.length * 3)) * 100}%`, background: c.color }} /></span></a>
        })}</div>
      </Section>
      <Section title={t(T.mine)} more={<b className="font-kufi">{n(totalStars(p))} ★</b>}>
        {!mine.length ? <a href="#/games" className="btn w-full">{t(T.none)}</a> : <ul className="grid gap-2 sm:grid-cols-2">{mine.map(([id, times]) => { const g = gameById(id); return g && <li key={id}><a href={`#/play/${id}`} className="flex items-center gap-3 rounded-2xl bg-white p-2 pe-4 ring-2 ring-line ring-inset"><span className="grid size-14 place-items-center rounded-xl" style={{ background: CATEGORIES.find((c) => c.id === g.cat)!.color }}><GameArt id={id} className="w-12" /></span><b className="me-auto font-kufi text-[0.95rem]">{t(g.title)}<small className="block font-sans font-normal text-soft">{n(times)} {t(T.times)}</small></b><Stars n={p.best[id] ?? 0} /></a></li> })}</ul>}
      </Section>
    </>
  )
}
