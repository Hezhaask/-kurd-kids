import { useState } from 'react'
import { AGES, LANGS, LANG_NAMES, UI, useT, type Tri } from '../lib/i18n'
import { addProfile, setState } from '../lib/store'
import { AVATARS, NICKS } from '../lib/rewards'
import { play } from '../lib/sound'
import type { Age } from '../lib/util'
import { go } from '../lib/router'
import { Avatar, Qaspa } from '../art/animals'
import { BackupBox } from '../components/BackupBox'
import { pic } from '../art/pic'
import { Band } from '../art/scene'

const T = {
  hi: ['بەخێربێیت! من قاسپەم', 'أهلًا! أنا قاسبة', 'Welcome! I’m Qaspa'],
  age: ['تەمەنت چەندە؟', 'كم عمرك؟', 'How old are you?'],
  who: ['وێنەی خۆت هەڵبژێرە', 'اختر صورتك', 'Choose your picture'],
  nick: ['نازناوێک هەڵبژێرە', 'اختر لقبًا', 'Choose a nickname'],
  safe: ['ناوی ڕاستەقینە پێویست ناکات. هیچ زانیارییەک لەم ئامێرە ناچێتە دەرەوە.', 'لا حاجة للاسم الحقيقي. لا تخرج أي معلومات من هذا الجهاز.', 'No real name needed. Nothing leaves this device.'],
} satisfies Record<string, Tri>

export function Welcome({ onDone }: { onDone?: () => void }) {
  const { t, lang } = useT()
  const [age, setAge] = useState<Age | null>(null)
  const [avatar, setAvatar] = useState('kew')
  const [nick, setNick] = useState(0)
  const ring = (on: boolean) => (on ? 'bg-sun ring-4 ring-ink' : 'bg-white ring-2 ring-line')
  return (
    <main className="pb-16">
      <img src={pic('cover')} alt={t(UI.brand)} draggable={false} className="mx-auto block aspect-[4/3] w-full max-w-2xl object-cover md:mt-4 md:rounded-[2rem]" />
      <Band className="mx-auto block md:hidden" />
      <div className="mt-4 flex justify-center gap-2 px-4">{LANGS.map((l) => <button key={l} lang={l} aria-pressed={lang === l} onClick={() => setState({ lang: l })} className={`min-h-11 rounded-xl px-4 font-kufi text-sm font-bold ${lang === l ? 'bg-ink text-white' : 'bg-white ring-2 ring-line ring-inset'}`}>{LANG_NAMES[l]}</button>)}</div>
      <div className="mx-auto max-w-xl px-4 text-center">
        <div className="mt-4 flex items-center justify-center gap-3"><Qaspa size={104} wave className="shrink-0" /><h1 className="text-2xl sm:text-3xl">{t(T.hi)}</h1></div>
        <h2 className="mb-3 mt-5 text-xl">{t(T.age)}</h2>
        <div className="grid grid-cols-3 gap-3">{AGES.map((a, i) => <button key={i} data-age={i} aria-pressed={age === i} onClick={() => { play('good'); setAge(i as Age) }} className={`grid justify-items-center rounded-3xl px-1 pb-3 pt-2 font-kufi font-bold ${ring(age === i)}`}><Avatar id={['rabbit', 'fox', 'goat'][i]} size={[46, 58, 70][i]} /><span className="mt-auto pt-2">{t(a.range)}</span></button>)}</div>
        <h2 className="mb-3 mt-8 text-xl">{t(T.who)}</h2>
        <div className="flex justify-center gap-3">{AVATARS.filter((a) => !a.price).map((a) => <button key={a.id} aria-label={t(a.name)} aria-pressed={avatar === a.id} onClick={() => { play('tap'); setAvatar(a.id) }} className={`rounded-3xl p-1.5 ${ring(avatar === a.id)}`}><Avatar id={a.id} size={62} /></button>)}</div>
        <h2 className="mb-3 mt-8 text-xl">{t(T.nick)}</h2>
        <div className="flex flex-wrap justify-center gap-2">{NICKS.map((x, i) => <button key={i} aria-pressed={nick === i} onClick={() => { play('tap'); setNick(i) }} className={`min-h-12 rounded-2xl px-4 font-kufi text-sm font-bold ${ring(nick === i)}`}>{t(x)}</button>)}</div>
        <button className="btn mt-9 w-full text-xl" style={{ minHeight: 68 }} disabled={age === null} data-enter onClick={() => { addProfile(nick, avatar, age!); play('mascot'); go(''); scrollTo(0, 0); onDone?.() }}>{t(UI.start)}</button>
        <p className="mt-4 text-soft">{t(T.safe)}</p>
        {!onDone && <div className="mt-3"><BackupBox compact /></div>}
      </div>
    </main>
  )
}
