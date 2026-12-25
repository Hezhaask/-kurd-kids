import { GAMES } from '../data/games'
import type { Tri } from './i18n'
import type { Profile } from './store'
import { type Age, seeded } from './util'

export const REWARDS = { coinsPerStar: 5, xpPerStar: 10, dailyBonus: 30, paidPlaysPerDay: 3, surah: 25 }

/** Three games, the same for everyone in an age group on a given day. */
export function dailyGames(day: string, age: Age): string[] {
  const r = seeded(day + age)
  const pickFrom = (cats: string[]) => {
    const list = GAMES.filter((g) => cats.includes(g.cat) && g.from <= age)
    return list[Math.floor(r() * list.length)].id
  }
  return [pickFrom(['kurdish']), pickFrom(['language', 'knowledge']), pickFrom(['brain', 'math'])]
}

export interface Badge {
  id: string
  icon: string
  name: Tri
  how: Tri
  earned: (p: Profile) => boolean
}
const played = (p: Profile, cat: string) => GAMES.filter((g) => g.cat === cat && p.plays[g.id]).length
const plays = (p: Profile) => Object.values(p.plays).reduce((a, b) => a + b, 0)

export const BADGES: Badge[] = [
  { id: 'first', icon: '🌱', name: ['یەکەم هەنگاو', 'الخطوة الأولى', 'First step'], how: ['یەک یاری تەواو بکە', 'أكمل لعبة واحدة', 'Finish one game'], earned: (p) => plays(p) >= 1 },
  { id: 'ten', icon: '🎒', name: ['یاریزانی چالاک', 'لاعب نشيط', 'Busy player'], how: ['١٠ جار یاری تەواو بکە', 'أكمل ١٠ ألعاب', 'Finish 10 games'], earned: (p) => plays(p) >= 10 },
  { id: 'dama', icon: '👑', name: ['ئاغای دامە', 'آغا الدامة', 'Agha of dama'], how: ['لە دامە ٣ ئەستێرە بهێنە', 'احصل على ٣ نجوم في الدامة', 'Get 3 stars in dama'], earned: (p) => p.best.dama === 3 },
  { id: 'gul', icon: '🧦', name: ['وەستای گۆرەوی', 'أسطى الجوارب', 'Sock-game master'], how: ['لە گۆرەویبازی ٣ ئەستێرە بهێنە', 'احصل على ٣ نجوم في لعبة الجوارب', 'Get 3 stars in the sock game'], earned: (p) => p.best.joraben === 3 },
  { id: 'heritage', icon: '🏔️', name: ['منداڵی کوردەواری', 'ابن التراث', 'Heritage explorer'], how: ['٥ یاریی بەشی کوردەواری تاقی بکەرەوە', 'جرّب ٥ ألعاب من قسم التراث', 'Try 5 games in the Kurdish section'], earned: (p) => played(p, 'kurdish') >= 5 },
  { id: 'brain', icon: '🧠', name: ['مێشکی تیژ', 'عقل حاد', 'Sharp mind'], how: ['٥ یاریی ژیری تاقی بکەرەوە', 'جرّب ٥ ألعاب ذكاء', 'Try 5 thinking games'], earned: (p) => played(p, 'brain') >= 5 },
  { id: 'letters', icon: '✍️', name: ['هاوڕێی پیتەکان', 'صديق الحروف', 'Friend of letters'], how: ['٤ یاریی زمان تاقی بکەرەوە', 'جرّب ٤ ألعاب لغة', 'Try 4 language games'], earned: (p) => played(p, 'language') >= 4 },
  { id: 'math', icon: '🧮', name: ['ژمێریاری زیرەک', 'المحاسب الذكي', 'Clever counter'], how: ['٤ یاریی بیرکاری تاقی بکەرەوە', 'جرّب ٤ ألعاب حساب', 'Try 4 math games'], earned: (p) => played(p, 'math') >= 4 },
  { id: 'knowledge', icon: '🔭', name: ['زانای بچووک', 'العالم الصغير', 'Little scholar'], how: ['٤ یاریی زانیاری تاقی بکەرەوە', 'جرّب ٤ ألعاب معلومات', 'Try 4 knowledge games'], earned: (p) => played(p, 'knowledge') >= 4 },
  { id: 'artist', icon: '🎨', name: ['هونەرمەند', 'الفنان', 'Artist'], how: ['٣ کاری هونەری تەواو بکە', 'أنجز ٣ أعمال فنية', 'Finish 3 art activities'], earned: (p) => played(p, 'art') >= 3 },
  { id: 'daily', icon: '☀️', name: ['پاڵەوانی ڕۆژ', 'بطل اليوم', 'Hero of the day'], how: ['ئاڵنگاریی ڕۆژێک تەواو بکە', 'أكمل تحدي يوم كامل', 'Finish one daily challenge'], earned: (p) => p.dailyDone >= 1 },
  { id: 'wudu', icon: '💧', name: ['پاک و خاوێن', 'طاهر ونظيف', 'Clean and ready'], how: ['لە دەستنوێژ ٣ ئەستێرە بهێنە', 'احصل على ٣ نجوم في الوضوء', 'Get 3 stars in wudu'], earned: (p) => p.best.wudu === 3 },
  { id: 'salah', icon: '🕌', name: ['نوێژخوێنی بچووک', 'المصلي الصغير', 'Little worshipper'], how: ['لە نوێژ ٣ ئەستێرە بهێنە', 'احصل على ٣ نجوم في الصلاة', 'Get 3 stars in prayer'], earned: (p) => p.best.salah === 3 },
  { id: 'adhkar', icon: '🤲', name: ['زمانی نوێژ', 'لسان الصلاة', 'Words of prayer'], how: ['هەر ٥ دەقەکەی نوێژ فێر ببە', 'تعلّم نصوص الصلاة الخمسة', 'Learn all 5 texts of the prayer'], earned: (p) => Object.keys(p.adhkar ?? {}).length >= 5 },
  { id: 'reader', icon: '📚', name: ['خوێنەری باش', 'قارئ جيد', 'Good reader'], how: ['٥ چیرۆک بخوێنەرەوە', 'اقرأ ٥ قصص', 'Read 5 stories'], earned: (p) => (p.plays.story ?? 0) >= 5 },
  { id: 'surah1', icon: '📖', name: ['یەکەم سورەت', 'أول سورة', 'First surah'], how: ['سورەتێک لەبەر بکە', 'احفظ سورة واحدة', 'Memorize one surah'], earned: (p) => Object.keys(p.surahs ?? {}).length >= 1 },
  { id: 'surah5', icon: '🥉', name: ['٥ سورەت', '٥ سور', '5 surahs'], how: ['٥ سورەت لەبەر بکە', 'احفظ ٥ سور', 'Memorize 5 surahs'], earned: (p) => Object.keys(p.surahs ?? {}).length >= 5 },
  { id: 'surah11', icon: '🥈', name: ['١١ سورەت', '١١ سورة', '11 surahs'], how: ['١١ سورەت لەبەر بکە', 'احفظ ١١ سورة', 'Memorize 11 surahs'], earned: (p) => Object.keys(p.surahs ?? {}).length >= 11 },
  { id: 'surah22', icon: '🥇', name: ['هاوڕێی قورئان', 'صديق القرآن', 'Friend of the Quran'], how: ['هەر ٢٢ سورەتەکە لەبەر بکە', 'احفظ السور الـ٢٢ كلها', 'Memorize all 22 surahs'], earned: (p) => Object.keys(p.surahs ?? {}).length >= 22 },
  { id: 'stars50', icon: '🌟', name: ['ئاسمانی پڕ ئەستێرە', 'سماء مليئة بالنجوم', 'Sky full of stars'], how: ['٥٠ ئەستێرە کۆ بکەرەوە', 'اجمع ٥٠ نجمة', 'Collect 50 stars'], earned: (p) => Object.values(p.best).reduce((a, b) => a + b, 0) >= 50 },
]

export interface ShopItem { id: string; price: number; name: Tri }
export const AVATARS: ShopItem[] = [
  { id: 'kew', price: 0, name: ['کەو', 'حجل', 'Partridge'] },
  { id: 'goat', price: 0, name: ['بزنە کێوی', 'ماعز جبلي', 'Wild goat'] },
  { id: 'rabbit', price: 0, name: ['کەروێشک', 'أرنب', 'Rabbit'] },
  { id: 'fox', price: 0, name: ['ڕێوی', 'ثعلب', 'Fox'] },
  { id: 'bear', price: 60, name: ['ورچ', 'دب', 'Bear'] },
  { id: 'deer', price: 100, name: ['ئاسک', 'غزال', 'Deer'] },
  { id: 'lion', price: 150, name: ['شێر', 'أسد', 'Lion'] },
  { id: 'eagle', price: 220, name: ['هەڵۆ', 'نسر', 'Eagle'] },
]
export const THEMES: ShopItem[] = [
  { id: 'spring', price: 0, name: ['بەهار', 'الربيع', 'Spring'] },
  { id: 'newroz', price: 80, name: ['نەورۆز', 'نوروز', 'Newroz'] },
  { id: 'winter', price: 120, name: ['زستان', 'الشتاء', 'Winter'] },
  { id: 'night', price: 160, name: ['شەوی هاوین', 'ليلة صيف', 'Summer night'] },
]
export const NICKS: Tri[] = [
  ['ئاسکی خێرا', 'الغزال السريع', 'Swift Deer'],
  ['شێری ئازا', 'الأسد الشجاع', 'Brave Lion'],
  ['هەڵۆی بەرز', 'النسر العالي', 'High Eagle'],
  ['ڕێوی زیرەک', 'الثعلب الذكي', 'Clever Fox'],
  ['پەپوولەی ڕەنگین', 'الفراشة الملونة', 'Bright Butterfly'],
  ['ئەستێرەی گەش', 'النجمة اللامعة', 'Shining Star'],
  ['گوڵی نەورۆز', 'زهرة نوروز', 'Newroz Flower'],
  ['کەوی شاخ', 'حجل الجبل', 'Mountain Partridge'],
  ['ورچی میهرەبان', 'الدب اللطيف', 'Kind Bear'],
  ['مانگی ڕووناک', 'القمر المنير', 'Bright Moon'],
  ['هەنگی چالاک', 'النحلة النشيطة', 'Busy Bee'],
  ['بەفری سپی', 'الثلج الأبيض', 'White Snow'],
]
