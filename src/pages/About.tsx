import { UI, useT, type Tri } from '../lib/i18n'
import { ITEMS } from '../art/items'
import { Item } from '../art/items'
import { Qaspa } from '../art/animals'
import { PageTitle, Section } from '../components/ui'

const T = {
  lead: ['KurdKids شوێنێکە بۆ یاری، بە زمانی کوردی و لەگەڵ کلتووری کوردی. قاسپە، کەوی چیاکانمان، هاوڕێی ڕێگاکەتە.', 'KurdKids مكان للعب بالكردية ومع الثقافة الكردية. قاسبة، حجل جبالنا، رفيقك.', 'KurdKids is a place to play in Kurdish and with Kurdish culture. Qaspa, a partridge from our mountains, comes along.'],
  safe: ['پەیمانی ئێمە', 'وعدنا', 'Our promise'],
  items: ['شتە کوردەوارییەکان بناسە', 'تعرّف على أشياء من التراث', 'Things from Kurdish life'],
  honest: ['یارییە کۆنەکان', 'الألعاب القديمة', 'The old games'],
  honestText: ['دامە و گۆرەویبازی یاریی ڕاستەقینەی کوردەوارین و یاساکانیان لە سەرچاوەوە وەرگیراون. یارییەکانی تری ئەو بەشە نوێن یان جیهانین، و پێش هەر یارییەک ئەوەمان نووسیوە. یاسای یارییە کۆنەکان لە ناوچەیەک بۆ ناوچەیەک دەگۆڕێت.', 'الدامة ولعبة الجوارب لعبتان تراثيتان حقيقيتان وقواعدهما مأخوذة من مصادر. الألعاب الأخرى في القسم حديثة أو عالمية وقد ذكرنا ذلك قبل كل لعبة. تختلف القواعد من منطقة إلى أخرى.', 'Dama and the sock game are real traditional games, with rules taken from published sources. The others in that section are modern or international, and we say so before each one. Old rules differ from place to place.'],
} satisfies Record<string, Tri>
const PROMISE: Tri[] = [
  ['ڕیکلام، چات و کڕین نییە.', 'لا إعلانات ولا دردشة ولا شراء.', 'No ads, no chat, no purchases.'],
  ['ناوی ڕاستەقینە و زانیاریی کەسی داوا ناکەین.', 'لا نطلب الاسم الحقيقي ولا معلومات شخصية.', 'We never ask for a real name or personal details.'],
  ['خەڵاتەکان هەمیشە دیارن؛ هیچ سندووقێکی بەخت نییە.', 'الجوائز معروفة دائمًا؛ لا صناديق حظ.', 'Rewards are always known in advance; there are no loot boxes.'],
  ['دوای یەکەم کردنەوە بێ ئینتەرنێتیش کار دەکات، تەنها دەنگی قورئان ئینتەرنێتی دەوێت.', 'يعمل بلا إنترنت بعد أول فتح، ما عدا صوت القرآن.', 'After the first visit it works without internet, except the Quran recitation.'],
]
export function About() {
  const { t } = useT()
  return (
    <>
      <PageTitle title={t(UI.about)}><Qaspa size={100} wave /></PageTitle>
      <p className="max-w-prose text-lg leading-loose">{t(T.lead)}</p>
      <Section title={t(T.safe)}><ul className="grid gap-3 sm:grid-cols-2">{PROMISE.map((x) => <li key={x[2]} className="rounded-2xl bg-green-100 p-4 font-semibold">{t(x)}</li>)}</ul></Section>
      <Section title={t(T.honest)}><p className="max-w-prose leading-loose">{t(T.honestText)}</p></Section>
      <Section title={t(T.items)}><ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">{Object.entries(ITEMS).map(([id, x]) => <li key={id} className="panel p-4 text-center"><Item id={id} size={96} className="mx-auto" /><h3 className="mt-2">{t(x.name)}</h3><p className="text-sm text-soft">{t(x.fact)}</p></li>)}</ul></Section>
    </>
  )
}
