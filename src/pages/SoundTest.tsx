import { useState } from 'react'
import { Check, Volume2 } from 'lucide-react'
import { useT, type Tri } from '../lib/i18n'
import { setState, useStore, type SoundWay } from '../lib/store'
import { isIPad, play, report, soundWay, tryWay } from '../lib/sound'
import { PageTitle } from '../components/ui'

const WAYS: SoundWay[] = ['file', 'web', 'drawn']
const T = {
  title: ['تاقیکردنەوەی دەنگ', 'اختبار الصوت', 'Sound test'],
  how: ['دەنگی ئامێرەکە بەرز بکەرەوە، پاشان یەک لەدوای یەک دەست لە هەر دەنگێک بدە. ئەوەی گوێت لێی بوو هەڵیبژێرە.', 'ارفع صوت الجهاز ثم المس كل صوت على حدة، واختر الذي سمعته.', 'Turn the volume up, tap each sound in turn, and choose one that you heard.'],
  sound: ['دەنگی', 'الصوت', 'Sound'],
  heard: ['ئەمەم بیست', 'سمعت هذا', 'I heard this'],
  saved: ['پاشەکەوت کرا. لەمەودوا دوگمەکان بەم شێوەیە دەنگیان دەبێت.', 'تم الحفظ. ستعمل أصوات الأزرار بهذه الطريقة.', 'Saved. The buttons will now sound this way.'],
  none: ['هیچیان نابیستیت؟', 'لم تسمع شيئًا؟', 'Heard none of them?'],
  noneText: ['لە گۆشەی سەرەوەی ڕاستی ئایپادەکە پەنجەت بۆ خوارەوە بهێنە تا Control Center دەکرێتەوە. ئەگەر نیشانەی زەنگ 🔔 ڕەنگی گۆڕابوو یان هێڵی بەسەردا بوو (Silent Mode)، دەستی لێ بدە تا بکوژێتەوە، پاشان دووبارە تاقی بکەرەوە.', 'اسحب من الزاوية العليا اليمنى للآيباد لفتح مركز التحكم. إن كان رمز الجرس 🔔 مفعّلًا (الوضع الصامت) فالمسه لإيقافه ثم أعد المحاولة.', 'Swipe down from the top right corner of the iPad to open Control Center. If the bell 🔔 (Silent Mode) is on, tap it to turn it off, then try again.'],
} satisfies Record<string, Tri>

export function SoundTest() {
  const { t, n } = useT()
  const kept = useStore((s) => s.soundWay)
  const [tried, setTried] = useState<SoundWay | null>(null)
  const [saved, setSaved] = useState(false)
  const keep = (way: SoundWay) => { setState({ soundWay: way, sound: true }); setSaved(true); play('good') }
  return (
    <div className="mx-auto max-w-lg">
      <PageTitle title={t(T.title)} />
      <p className="text-lg leading-loose">{t(T.how)}</p>
      <ol className="mt-5 grid gap-3">
        {WAYS.map((way, i) => (
          <li key={way} className={`panel flex flex-wrap items-center gap-3 p-4 ${kept === way ? 'ring-4 ring-leaf' : ''}`}>
            <button className="btn btn-sun flex-1" data-try={way} onClick={() => { setSaved(false); setTried(way); tryWay(way) }}><Volume2 />{t(T.sound)} {n(i + 1)}</button>
            <button className="btn btn-plain btn-sm" data-keep={way} disabled={tried !== way} onClick={() => keep(way)}><Check size={20} />{t(T.heard)}</button>
          </li>
        ))}
      </ol>
      {saved && <p role="status" className="mt-4 rounded-2xl bg-green-100 p-4 font-bold">{t(T.saved)}</p>}
      <h2 className="mt-7">{t(T.none)}</h2>
      <p className="mt-1 leading-loose">{t(T.noneText)}</p>
      <p dir="ltr" className="mt-6 text-center text-xs text-soft">{isIPad() ? 'iPad' : 'other'} / {/Version\/([\d.]+)|OS (\d+[_\d]*)/.exec(navigator.userAgent)?.slice(1).find(Boolean) ?? '?'} / {soundWay()} / {report || 'ok'}</p>
    </div>
  )
}
