import { useStore } from './store'

/** One text in the three supported languages: Kurdish Sorani, Arabic, English. */
export type Tri = readonly [ckb: string, ar: string, en: string]
export type Lang = 'ckb' | 'ar' | 'en'
export const LANGS: Lang[] = ['ckb', 'ar', 'en']
export const LANG_NAMES: Record<Lang, string> = { ckb: 'کوردی', ar: 'العربية', en: 'English' }

export const pick = (lang: Lang, tri: Tri) => tri[LANGS.indexOf(lang)]
export const digits = (lang: Lang, v: number | string) =>
  lang === 'en' ? String(v) : String(v).replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[+d])

export function useT() {
  const lang = useStore((s) => s.lang)
  return {
    lang,
    dir: lang === 'en' ? ('ltr' as const) : ('rtl' as const),
    t: (tri: Tri) => pick(lang, tri),
    n: (v: number | string) => digits(lang, v),
  }
}

export const UI = {
  brand: ['یاریگەی منداڵانی کورد', 'ملعب أطفال كوردستان', 'The Kurdish kids’ playground'],
  home: ['سەرەتا', 'الرئيسية', 'Home'],
  games: ['یارییەکان', 'الألعاب', 'Games'],
  daily: ['ئاڵنگاریی ڕۆژ', 'تحدي اليوم', 'Daily'],
  prizes: ['خەڵاتەکانم', 'جوائزي', 'Prizes'],
  progress: ['پێشکەوتنم', 'تقدّمي', 'Progress'],
  parents: ['دایک و باوک', 'الوالدان', 'Parents'],
  about: ['دەربارەی KurdKids', 'حول KurdKids', 'About KurdKids'],
  back: ['گەڕانەوە', 'رجوع', 'Back'],
  start: ['دەست پێ بکە', 'ابدأ', 'Start'],
  again: ['دووبارە یاری بکە', 'العب مجددًا', 'Play again'],
  more: ['یارییەکی تر', 'لعبة أخرى', 'Another game'],
  restart: ['لە سەرەتاوە', 'من البداية', 'Restart'],
  undo: ['گەڕاندنەوە', 'تراجع', 'Undo'],
  hint: ['یارمەتی', 'مساعدة', 'Hint'],
  done: ['تەواو', 'تم', 'Done'],
  next: ['دواتر', 'التالي', 'Next'],
  close: ['داخستن', 'إغلاق', 'Close'],
  how: ['چۆن یاری دەکرێت؟', 'كيف نلعب؟', 'How to play'],
  soundOn: ['دەنگ کراوەیە', 'الصوت مفعّل', 'Sound is on'],
  soundOff: ['دەنگ کوژاوەیە', 'الصوت مغلق', 'Sound is off'],
  language: ['زمان', 'اللغة', 'Language'],
  coins: ['سکە', 'قطعة', 'coins'],
  stars: ['ئەستێرە', 'نجوم', 'stars'],
  level: ['ئاست', 'المستوى', 'Level'],
  xp: ['خاڵ', 'نقاط', 'points'],
  vsCpu: ['لەگەڵ کۆمپیوتەر', 'ضد الحاسوب', 'Against the computer'],
  vsFriend: ['لەگەڵ هاوڕێیەک', 'مع صديق', 'With a friend'],
  easy: ['ئاسان', 'سهل', 'Easy'],
  medium: ['مامناوەند', 'متوسط', 'Medium'],
  hard: ['قورس', 'صعب', 'Hard'],
  yourTurn: ['نۆرەی تۆیە', 'دورك', 'Your turn'],
  cpuTurn: ['قاسپە بیر دەکاتەوە…', 'قاسبة يفكّر…', 'Qaspa is thinking…'],
  youWon: ['بردتەوە!', 'لقد فزت!', 'You won!'],
  youLost: ['ئەمجارە قاسپە بردیەوە', 'فاز قاسبة هذه المرة', 'Qaspa won this time'],
  draw: ['یەکسان بوون', 'تعادل', 'It’s a draw'],
} as const satisfies Record<string, Tri>

export const AGES: { range: Tri; name: Tri }[] = [
  { range: ['٣ بۆ ٥ ساڵ', '٣ إلى ٥ سنوات', 'Ages 3–5'], name: ['بچووک', 'صغير', 'Little'] },
  { range: ['٦ بۆ ٨ ساڵ', '٦ إلى ٨ سنوات', 'Ages 6–8'], name: ['ناوەند', 'متوسط', 'Middle'] },
  { range: ['٩ بۆ ١١ ساڵ', '٩ إلى ١١ سنة', 'Ages 9–11'], name: ['گەورە', 'كبير', 'Big'] },
]
