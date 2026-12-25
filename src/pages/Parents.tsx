import { useState, type FormEvent, type ReactNode } from 'react'
import { Award, ShieldCheck, Trash2, UserPlus } from 'lucide-react'
import { CATEGORIES, gameById } from '../data/games'
import { AGES, LANGS, LANG_NAMES, UI, useT, type Lang, type Tri } from '../lib/i18n'
import { NICKS } from '../lib/rewards'
import { emptyDay, hashPin, minutesLeft, patchProfile, removeProfile, setState, totalStars, useStore, type Profile } from '../lib/store'
import { between, dayKey, range, type Age } from '../lib/util'
import { Avatar } from '../art/animals'
import { Choice, PageTitle, Stars } from '../components/ui'
import { BackupBox } from '../components/BackupBox'
import { Welcome } from './Welcome'

const T = {
  title: ['بەشی دایک و باوک', 'قسم الوالدين', 'For parents'],
  gate: ['ئەم بەشە بۆ گەورەکانە', 'هذا القسم للكبار', 'This part is for grown-ups'],
  solve: ['بۆ چوونەژوورەوە ئەم ژمارەیە بدۆزەرەوە', 'للدخول أوجد الناتج', 'Solve this to go on'],
  setPin: ['وشەیەکی نهێنی ٤ ژمارەیی دابنێ', 'اختر رمزًا من ٤ أرقام', 'Choose a 4-digit PIN'],
  enterPin: ['ژمارەی نهێنی بنووسە', 'أدخل الرمز', 'Enter your PIN'],
  forgot: ['ژمارەکەم لەبیر چووە', 'نسيت الرمز', 'I forgot my PIN'],
  wrong: ['ڕاست نییە. دووبارە هەوڵ بدەرەوە.', 'غير صحيح. حاول مجددًا.', 'That’s not right. Try again.'],
  enter: ['بڕۆ ژوورەوە', 'دخول', 'Go in'],
  today: ['ئەمڕۆ', 'اليوم', 'Today'],
  week: ['کاتی یاری لە ٧ ڕۆژی ڕابردوودا', 'وقت اللعب في آخر ٧ أيام', 'Playing time, last 7 days'],
  min: ['خولەک', 'دقيقة', 'min'],
  learn: ['بەشەکانی فێربوون', 'مجالات التعلم', 'Learning areas'],
  learnText: ['کاتی یاری لە هەر بەشێک، ٧ ڕۆژی ڕابردوو', 'وقت اللعب في كل قسم، آخر ٧ أيام', 'Time in each section, last 7 days'],
  played: ['یارییە کراوەکان', 'الألعاب التي لعبها', 'Games played'],
  age: ['گرووپی تەمەن', 'الفئة العمرية', 'Age group'],
  sound: ['دەنگ', 'الصوت', 'Sound'],
  on: ['کراوە', 'مفعّل', 'On'], off: ['کوژاوە', 'مغلق', 'Off'],
  limit: ['کاتی یاری لە ڕۆژێکدا', 'وقت اللعب اليومي', 'Daily playing time'],
  none: ['بێ سنوور', 'بلا حد', 'No limit'],
  advice: ['ئامۆژگاری', 'نصيحة', 'Recommendation'],
  who: ['ڕێکخراوی تەندروستیی جیهانی بۆ منداڵی ٣ و ٤ ساڵان ڕۆژانە زیاتر لە ١ کاتژمێر کاتی دانیشتن لەبەردەم شاشە پێشنیار ناکات، و کەمتر باشترە.', 'توصي منظمة الصحة العالمية بألا يتجاوز وقت الشاشة مع الجلوس ساعة يوميًا لعمر ٣ و٤ سنوات، والأقل أفضل.', 'For ages 3 and 4, the World Health Organization advises no more than 1 hour of sedentary screen time a day, and less is better.'],
  older: ['بۆ منداڵی گەورەتر ژمارەیەکی دیاریکراو نییە کە بۆ هەمووان بگونجێت. پێشنیاری ئێمە ٣٠ بۆ ٤٥ خولەکە، لەگەڵ یاریی دەرەوە و خەوی باش.', 'لا يوجد رقم واحد يناسب جميع الأطفال الأكبر. نقترح ٣٠ إلى ٤٥ دقيقة مع اللعب في الخارج والنوم الجيد.', 'No single number fits every older child. Our own suggestion is 30 to 45 minutes, alongside outdoor play and good sleep.'],
  up: ['کاتی ئەمڕۆ تەواو بووە.', 'انتهى وقت اليوم.', 'Today’s time is used up.'],
  more: ['١٥ خولەکی تر بدە', 'أعطِ ١٥ دقيقة إضافية', 'Give 15 more minutes'],
  add: ['یاریزانێک زیاد بکە', 'أضف لاعبًا', 'Add a player'],
  del: ['سڕینەوەی ئەم یاریزانە', 'حذف هذا اللاعب', 'Delete this player'],
  sure: ['هەموو ئەستێرە و سکەکانی دەسڕێنەوە و ناگەڕێنەوە. دڵنیایت؟', 'ستُحذف كل نجومه وقطعه نهائيًا. هل أنت متأكد؟', 'All stars and coins will be gone for good. Are you sure?'],
  yes: ['بەڵێ، بیسڕەوە', 'نعم، احذف', 'Yes, delete'], no: ['نەخێر', 'لا', 'No'],
  privacy: ['پاراستنی منداڵ', 'حماية الطفل', 'Your child’s privacy'],
  privacyText: ['هەموو زانیارییەکان تەنها لەم ئامێرەدا هەڵدەگیرێن. ناوی ڕاستەقینە، ئیمەیڵ، وێنە و شوێن داوا ناکەین. ڕیکلام، چات و کڕین نییە. ئەم ژمارە نهێنییە منداڵ دوور دەخاتەوە، بەڵام پاراستنێکی تەواو نییە.', 'تُحفظ كل البيانات على هذا الجهاز فقط. لا نطلب الاسم الحقيقي أو البريد أو الصور أو الموقع. لا إعلانات ولا دردشة ولا شراء. هذا الرمز يبعد الأطفال لكنه ليس حماية كاملة.', 'Everything is stored on this device only. We never ask for a real name, email, photos or location. No ads, chat or purchases. The PIN keeps children out, but it is not strong security.'],
} satisfies Record<string, Tri>

/** Arabic-Indic and Persian digits are what a Kurdish keyboard types. */
const toLatin = (s: string) => s.replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d))).replace(/[۰-۹]/g, (d) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d))).replace(/\D/g, '')

function Gate({ onOpen }: { onOpen: () => void }) {
  const { t, n } = useT()
  const pin = useStore((s) => s.pin)
  const [step, setStep] = useState<'math' | 'new' | 'pin'>(pin ? 'pin' : 'math')
  const [sum, setSum] = useState(() => [between(13, 19), between(6, 9)])
  const [v, setV] = useState('')
  const [err, setErr] = useState(false)
  const submit = async (e: FormEvent) => {
    e.preventDefault()
    const bad = () => { setErr(true); setV('') }
    if (step === 'math') {
      if (+v !== sum[0] * sum[1]) { setSum([between(13, 19), between(6, 9)]); return bad() }
      setStep('new'); setV(''); setErr(false)
    } else if (step === 'new') {
      if (v.length !== 4) return bad()
      setState({ pin: await hashPin(v) }); onOpen()
    } else if ((await hashPin(v)) === pin) onOpen()
    else bad()
  }
  return (
    <form onSubmit={submit} className="panel mx-auto mt-8 grid max-w-sm grid-cols-[minmax(0,1fr)] gap-4 p-7 text-center">
      <ShieldCheck size={52} className="mx-auto text-[#15803d]" /><h1 className="text-2xl">{t(T.gate)}</h1>
      <label htmlFor="gate" className="font-kufi font-bold">{t(step === 'math' ? T.solve : step === 'new' ? T.setPin : T.enterPin)}{step === 'math' && <span dir="ltr" className="mt-2 block text-3xl">{n(sum[0])} × {n(sum[1])}</span>}</label>
      <input id="gate" key={step} autoFocus inputMode="numeric" autoComplete="off" type={step === 'pin' ? 'password' : 'text'} maxLength={4} value={v} onChange={(e) => { setErr(false); setV(toLatin(e.target.value)) }} dir="ltr" className="h-16 w-full min-w-0 rounded-2xl bg-paper text-center font-kufi text-3xl tracking-[0.3em] ring-2 ring-ink ring-inset" />
      <p role="alert" className="min-h-7 font-bold text-[#b91c1c]">{err && t(T.wrong)}</p>
      <button className="btn">{t(T.enter)}</button>
      {step === 'pin' && <button type="button" className="min-h-11 text-soft underline underline-offset-4" onClick={() => { setStep('math'); setV(''); setErr(false) }}>{t(T.forgot)}</button>}
    </form>
  )
}

const Box = ({ title, children }: { title: string; children: ReactNode }) => <section className="panel p-5"><h2 className="mb-3 text-lg">{title}</h2>{children}</section>

export function Parents() {
  const [open, setOpen] = useState(false)
  return open ? <Dashboard /> : <Gate onOpen={() => setOpen(true)} />
}

function Dashboard() {
  const { t, n, lang } = useT()
  const s = useStore((x) => x)
  const [adding, setAdding] = useState(false)
  const [asking, setAsking] = useState(false)
  const p = s.profiles.find((x) => x.id === s.active) ?? s.profiles[0]
  if (adding) return <Welcome onDone={() => setAdding(false)} />
  const days = range(7).map((i) => { const d = new Date(); d.setDate(d.getDate() - (6 - i)); return { d, day: p.days[dayKey(d)] ?? emptyDay() } })
  const mins = (sec: number) => Math.round(sec / 60)
  const peak = Math.max(10, ...days.map((x) => mins(x.day.sec)))
  const catSec = (id: string) => days.reduce((a, x) => a + (x.day.cats[id] ?? 0), 0)
  const catPeak = Math.max(60, ...CATEGORIES.map((c) => catSec(c.id)))
  const set = (patch: Partial<Profile>) => patchProfile(p.id, patch)
  const locale = { ckb: 'ckb-IQ', ar: 'ar-IQ', en: 'en' }[lang]
  const WD: Tri[] = [['یەک', 'أحد', 'Sun'], ['دوو', 'إثنين', 'Mon'], ['سێ', 'ثلاثاء', 'Tue'], ['چوار', 'أربعاء', 'Wed'], ['پێنج', 'خميس', 'Thu'], ['هەینی', 'جمعة', 'Fri'], ['شەممە', 'سبت', 'Sat']]
  return (
    <>
      <PageTitle title={t(T.title)}><Avatar id={p.avatar} size={64} /></PageTitle>
      <div className="mb-5 flex flex-wrap items-center gap-2">
        {s.profiles.map((x) => <button key={x.id} aria-pressed={x.id === p.id} onClick={() => { setState({ active: x.id }); setAsking(false) }} className={`flex min-h-14 items-center gap-2 rounded-2xl p-1.5 pe-4 font-kufi text-sm font-bold ${x.id === p.id ? 'bg-sun' : 'bg-white ring-2 ring-line ring-inset'}`}><Avatar id={x.avatar} size={42} />{t(NICKS[x.nick])}</button>)}
        <button className="flex min-h-14 items-center gap-2 rounded-2xl px-4 font-kufi text-sm font-bold ring-2 ring-line" onClick={() => { setAdding(true); scrollTo(0, 0) }}><UserPlus size={20} />{t(T.add)}</button>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <Box title={t(T.week)}>
          <div className="flex h-44 items-end gap-2" lang={locale}>{days.map(({ d, day }, i) => <div key={i} className="flex h-full flex-1 flex-col items-center justify-end gap-1 text-xs font-semibold"><span>{n(mins(day.sec))}</span><span className={`w-full max-w-9 rounded-t-lg ${i === 6 ? 'bg-[#15803d]' : 'bg-[#86c79b]'}`} style={{ height: `${(mins(day.sec) / peak) * 70}%`, minHeight: 3 }} /><span className="whitespace-nowrap">{i === 6 ? t(T.today) : t(WD[d.getDay()])}</span></div>)}</div>
          <p className="mt-3 text-soft">{t(T.today)}: <b className="text-ink">{n(mins(days[6].day.sec))} {t(T.min)}</b>، {n(days[6].day.plays)} {t(['یاری', 'ألعاب', 'games'])}</p>
        </Box>
        <Box title={t(T.learn)}>
          <p className="-mt-2 mb-3 text-sm text-soft">{t(T.learnText)}</p>
          <ul className="grid gap-2.5">{CATEGORIES.map((c) => <li key={c.id}><span className="flex justify-between text-sm font-semibold"><span>{t(c.name)}</span><span>{n(mins(catSec(c.id)))} {t(T.min)}</span></span><span className="mt-1 block h-3 rounded-full bg-line"><span className="block h-full rounded-full" style={{ width: `${(catSec(c.id) / catPeak) * 100}%`, background: c.color }} /></span></li>)}</ul>
        </Box>
        <Box title={t(T.limit)}>
          <Choice label={t(T.limit)} value={s.limit} onChange={(limit) => setState({ limit })} options={[15, 30, 45, 60, 0].map((v) => ({ v, name: v ? `${n(v)} ${t(T.min)}` : t(T.none) }))} />
          {minutesLeft(s, p) <= 0 && <div className="mt-4 rounded-2xl bg-amber-100 p-3 text-center"><p className="font-bold">{t(T.up)}</p><button className="btn btn-sun btn-sm mt-2" onClick={() => { const used = (p.days[dayKey()]?.sec ?? 0) / 60; setState({ extra: { day: dayKey(), min: Math.ceil(used - s.limit) + 15 } }) }}>{t(T.more)}</button></div>}
          <h3 className="mt-5">{t(T.advice)}</h3><p className="text-soft">{t(p.age === 0 ? T.who : T.older)}</p>
        </Box>
        <Box title={t(T.played)}>
          {Object.keys(p.plays).length ? <ul className="grid max-h-72 gap-1.5 overflow-y-auto pe-1">{Object.entries(p.plays).sort((a, b) => b[1] - a[1]).map(([id, k]) => { const g = gameById(id); return g && <li key={id} className="flex items-center gap-2 border-b border-line py-1.5"><span className="me-auto">{t(g.title)}</span><span className="text-soft">{n(k)}×</span><Stars n={p.best[id] ?? 0} size={15} /></li> })}</ul> : <p className="text-soft">{t(['هێشتا هیچ یارییەک تەواو نەکراوە.', 'لم تكتمل أي لعبة بعد.', 'No games finished yet.'])}</p>}
          <p className="mt-3 font-kufi font-bold">{n(totalStars(p))} {t(UI.stars)}، {n(Object.keys(p.badges).length)} {t(['مەدالیا', 'وسام', 'badges'])}</p>
        </Box>
        <Box title={t(['پاشەکەوت و گواستنەوە', 'الحفظ والنقل', 'Backup and transfer'])}><BackupBox /></Box>
        <Box title={t(['بڕوانامە', 'الشهادة', 'Certificate'])}><p className="-mt-2 mb-4 text-sm text-soft">{t(['بڕوانامەیەکی جوان بۆ منداڵەکەت چاپ بکە.', 'اطبع شهادة جميلة لطفلك.', 'Print a beautiful certificate for your child.'])}</p><a className="btn btn-plain btn-sm" href="#/certificate"><Award size={20} />{t(['بیبینە', 'اعرضها', 'Open'])}</a></Box>
        <Box title={t(T.age)}><Choice label={t(T.age)} value={p.age} onChange={(age) => set({ age: age as Age })} options={AGES.map((a, i) => ({ v: i, name: t(a.range) }))} /></Box>
        <Box title={`${t(T.sound)}، ${t(UI.language)}`}>
          <Choice label={t(T.sound)} value={s.sound ? 1 : 0} onChange={(v) => setState({ sound: !!v })} options={[{ v: 1, name: t(T.on) }, { v: 0, name: t(T.off) }]} />
          <a className="mt-2 inline-flex min-h-11 items-center font-semibold text-[#0369a1] underline" href="#/sound">{t(['دەنگی دوگمەکان نابیستیت؟', 'لا تسمع صوت الأزرار؟', 'Can’t hear the buttons?'])}</a>
          <div className="h-3" /><Choice<Lang> label={t(UI.language)} value={lang} onChange={(l) => setState({ lang: l })} options={LANGS.map((l) => ({ v: l, name: LANG_NAMES[l] }))} />
        </Box>
      </div>
      <section className="mt-4 rounded-3xl bg-green-100 p-5"><h2 className="flex items-center gap-2 text-lg"><ShieldCheck className="text-[#15803d]" />{t(T.privacy)}</h2><p className="mt-1">{t(T.privacyText)}</p></section>
      <div className="mt-6 text-center">
        {asking ? <div role="alertdialog" className="panel mx-auto max-w-md p-5"><p className="mb-4 font-bold">{t(NICKS[p.nick])}: {t(T.sure)}</p><div className="flex justify-center gap-3"><button className="btn btn-plain btn-sm" onClick={() => setAsking(false)}>{t(T.no)}</button><button className="btn btn-sm" style={{ background: '#b91c1c', boxShadow: '0 5px 0 #7f1d1d' }} onClick={() => { removeProfile(p.id); setAsking(false) }}>{t(T.yes)}</button></div></div>
          : <button className="inline-flex min-h-11 items-center gap-2 font-semibold text-[#b91c1c]" onClick={() => setAsking(true)}><Trash2 size={18} />{t(T.del)}</button>}
      </div>
    </>
  )
}
