import type { Tri } from '../lib/i18n'
import texts from './texts.json'
import type { Surah } from './quran'

/**
 * texts.json was cut by a script straight out of its sources: the Quran (Uthmani, compared with a second copy) and the
 * hadith collections. Never edit it by hand; tests/faith.test.ts guards it with a checksum. The meanings below are our
 * own short explanations for children, not a translation of the Quran.
 */
export interface Lesson { id: string; title: Tri; when: Tri; ref: Tri; lines: string[]; means: Tri[]; /** Recited: surah, first and last ayah */ quran?: { s: Surah; from: number; to: number } }
export const LESSONS: Lesson[] = [
  {
    id: 'fatiha', title: ['سورەتی فاتیحە', 'سورة الفاتحة', 'Surah al-Fatiha'], when: ['لە هەموو ڕکاتێکدا', 'في كل ركعة', 'In every rak‘ah'], ref: ['قورئان، سورەتی ١', 'القرآن، السورة ١', 'Quran, surah 1'],
    lines: texts.fatiha, quran: { s: { n: 1, name: 'الفاتحة', v: texts.fatiha }, from: 1, to: 7 },
    means: [
      ['بە ناوی خوای بەخشندەی میهرەبان دەست پێ دەکەم.', 'أبدأ باسم الله.', 'I begin in the name of Allah, the Most Merciful.'],
      ['هەموو سوپاسێک بۆ خوایە، پەروەردگاری هەموو جیهان.', 'كل الحمد لله رب كل شيء.', 'All praise is for Allah, the Lord of all worlds.'],
      ['خوا زۆر بەخشندە و میهرەبانە.', 'الله واسع الرحمة.', 'He is full of mercy.'],
      ['خاوەنی ڕۆژی دواییە.', 'هو مالك يوم القيامة.', 'He is the Master of the Last Day.'],
      ['تەنها تۆ دەپەرستین و تەنها لە تۆ داوای یارمەتی دەکەین.', 'لا نعبد إلا أنت ولا نستعين إلا بك.', 'You alone we worship, and You alone we ask for help.'],
      ['ڕێگای ڕاستمان پیشان بدە.', 'دلّنا على الطريق المستقيم.', 'Guide us to the straight path.'],
      ['ڕێگای ئەوانەی چاکەت لەگەڵ کردوون، نەک ئەوانەی تووڕەیت لێیان و نەک ئەوانەی ڕێگایان ون کردووە.', 'طريق من أنعمت عليهم، لا من غضبت عليهم ولا الضالين.', 'The path of those You have blessed, not of those who earned anger or went astray.'],
    ],
  },
  {
    id: 'tashahhud', title: ['تەحیات', 'التشهد', 'The tashahhud'], when: ['کاتێک لە نوێژدا بۆ تەحیات دادەنیشین', 'عند الجلوس للتشهد', 'While sitting in prayer'], ref: ['بوخاری ٨٣١', 'البخاري ٨٣١', 'Bukhari 831'], lines: texts.tashahhud,
    means: [
      ['هەموو سڵاو، نوێژ و وتەیەکی جوان بۆ خوایە.', 'كل تحية وصلاة وقول طيب لله.', 'All greetings, prayers and good words are for Allah.'],
      ['سڵاو و بەزەیی و بەرەکەتی خوات لێ بێت، ئەی پێغەمبەر.', 'السلام والرحمة والبركة على النبي.', 'Peace, mercy and blessings of Allah be upon you, O Prophet.'],
      ['سڵاو لە ئێمە و لە هەموو بەندە چاکەکانی خوا.', 'السلام علينا وعلى كل عبد صالح.', 'Peace be upon us and upon all good servants of Allah.'],
      ['شایەتی دەدەم کە هیچ پەرستراوێکی ڕاست نییە جگە لە الله.', 'أشهد أنه لا معبود بحق إلا الله.', 'I bear witness that none deserves worship but Allah.'],
      ['وە شایەتی دەدەم کە محەممەد بەندە و نێردراوی خوایە.', 'وأشهد أن محمدًا عبد الله ورسوله.', 'And I bear witness that Muhammad is His servant and messenger.'],
    ],
  },
  {
    id: 'salawat', title: ['سەڵاوات', 'الصلاة على النبي ﷺ', 'Prayer upon the Prophet ﷺ'], when: ['دوای تەحیاتی کۆتایی', 'بعد التشهد الأخير', 'After the last tashahhud'], ref: ['بوخاری ٣٣٧٠', 'البخاري ٣٣٧٠', 'Bukhari 3370'], lines: texts.salawat,
    means: [
      ['خوایە، دروود بڕژێنە سەر محەممەد و خێزان و شوێنکەوتووانی.', 'اللهم أثنِ على محمد وآله.', 'O Allah, honour Muhammad and his family.'],
      ['هەروەک چۆن دروودت ڕشت بەسەر ئیبراهیم و خێزانیدا. تۆ شایەنی سوپاس و گەورەییت.', 'كما أثنيت على إبراهيم وآله، إنك محمود ممجد.', 'As You honoured Ibrahim and his family. You are worthy of praise and glory.'],
      ['خوایە، بەرەکەت بخەرە محەممەد و خێزان و شوێنکەوتووانی.', 'اللهم بارك محمدًا وآله.', 'O Allah, bless Muhammad and his family.'],
      ['هەروەک چۆن بەرەکەتت خستە ئیبراهیم و خێزانی. تۆ شایەنی سوپاس و گەورەییت.', 'كما باركت إبراهيم وآله، إنك محمود ممجد.', 'As You blessed Ibrahim and his family. You are worthy of praise and glory.'],
    ],
  },
  {
    id: 'kursi', title: ['ئایەتی کورسی', 'آية الكرسي', 'Ayat al-Kursi'], when: ['دوای هەموو نوێژێکی فەرز', 'بعد كل صلاة مكتوبة', 'After every obligatory prayer'], ref: ['قورئان ٢:٢٥٥، نەسائی لە «الکبری» ٩٩٢٨', 'البقرة ٢٥٥، النسائي في الكبرى ٩٩٢٨', 'Quran 2:255, al-Nasa’i in al-Kubra 9928'],
    lines: texts.kursi, quran: { s: { n: 2, name: 'آية الكرسي', v: texts.kursi }, from: 255, to: 255 },
    means: [
      ['الله، جگە لەو هیچ پەرستراوێکی ڕاست نییە. هەمیشە زیندووە و هەموو شتێک بەڕێوە دەبات.', 'لا معبود بحق إلا الله، الحي القائم على كل شيء.', 'Allah: none deserves worship but Him, the Ever-Living who sustains everything.'],
      ['نە وەنەوز دەیگرێت و نە خەو.', 'لا نعاس يأخذه ولا نوم.', 'Neither drowsiness nor sleep takes Him.'],
      ['هەرچی لە ئاسمانەکان و زەویدایە هی ئەوە.', 'له كل ما في السماوات والأرض.', 'Everything in the heavens and the earth is His.'],
      ['کەس ناتوانێت لای ئەو تکا بکات بە مۆڵەتی خۆی نەبێت.', 'لا يشفع أحد عنده إلا بإذنه.', 'Nobody can plead with Him without His permission.'],
      ['دەزانێت چی لەبەردەمیاندایە و چی لە پشتیانەوەیە.', 'يعلم ما أمامهم وما خلفهم.', 'He knows what is before them and behind them.'],
      ['هیچیان لە زانستی ئەو نازانن، مەگەر ئەوەی خۆی بیەوێت.', 'لا يعلمون من علمه إلا ما شاء.', 'They know nothing of His knowledge except what He wills.'],
      ['کورسییەکەی ئاسمانەکان و زەوی گرتووەتەوە.', 'كرسيه يسع السماوات والأرض.', 'His Kursi extends over the heavens and the earth.'],
      ['پاراستنیان ماندووی ناکات.', 'لا يتعبه حفظهما.', 'Keeping them does not tire Him.'],
      ['ئەو بەرز و گەورەیە.', 'وهو العلي العظيم.', 'He is the Most High, the Most Great.'],
    ],
  },
]
/** After the prayer: Muslim 591 and 597. */
export const AFTER: { say: string; times: number; mean: Tri }[] = [
  { say: texts.after[0]!, times: 3, mean: ['داوای لێخۆشبوون لە خوا دەکەم.', 'أطلب المغفرة من الله.', 'I ask Allah to forgive me.'] },
  { say: texts.after[1]!, times: 1, mean: ['خوایە تۆ سەلامیت و ئاشتی و سەلامەتی لە تۆوەیە.', 'اللهم أنت السلام ومنك السلامة.', 'O Allah, You are Peace, and peace comes from You.'] },
  { say: 'سُبْحَانَ اللَّهِ', times: 33, mean: ['پاک و بێگەردی بۆ خوایە.', 'تنزيه الله عن كل نقص.', 'Glory be to Allah.'] },
  { say: 'الْحَمْدُ لِلَّهِ', times: 33, mean: ['سوپاس بۆ خوا.', 'الشكر والثناء لله.', 'Praise be to Allah.'] },
  { say: 'اللَّهُ أَكْبَرُ', times: 33, mean: ['خوا لە هەموو شتێک گەورەترە.', 'الله أكبر من كل شيء.', 'Allah is the Greatest.'] },
  { say: texts.after[2]!, times: 1, mean: ['هیچ پەرستراوێکی ڕاست نییە جگە لە الله. تاکە و هاوبەشی نییە. پاشایەتی و سوپاس بۆ ئەوە و بەسەر هەموو شتێکدا توانایە.', 'لا معبود بحق إلا الله وحده، له الملك والحمد وهو القادر على كل شيء.', 'None deserves worship but Allah alone. His is the kingdom and the praise, and He is able to do all things.'] },
]

const MEANS: Tri[] = [
  ['بڵێ: پەروەردگارم، زانستم زیاد بکە.', 'ادعُ الله أن يزيدك علمًا.', 'Say: My Lord, increase me in knowledge.'],
  ['باشترینتان ئەو کەسەیە کە فێری قورئان دەبێت و خەڵکیشی فێر دەکات.', 'أفضلكم من يتعلم القرآن ويعلّمه.', 'The best of you are those who learn the Quran and teach it.'],
  ['پێش نانخواردن «بسم الله» بڵێ، بە دەستی ڕاست بخۆ، و لەوەی نزیکتە بخۆ.', 'قل بسم الله، وكل بيمينك ومن أمامك.', 'Say Bismillah, eat with your right hand, and eat from what is near you.'],
  ['دڵەکان بە یادی خوا ئارام دەبن.', 'القلوب تهدأ بذكر الله.', 'Hearts find rest in remembering Allah.'],
  ['زەردەخەنەت بۆ براکەت خێرە.', 'ابتسامتك لأخيك صدقة.', 'Smiling at your brother is charity.'],
  ['قسەی خۆش خێرە.', 'الكلام الطيب صدقة.', 'A kind word is charity.'],
  ['قسەی جوان لەگەڵ خەڵک بکەن.', 'كلّموا الناس كلامًا حسنًا.', 'Speak kindly to people.'],
  ['تووڕە مەبە.', 'لا تجعل الغضب يغلبك.', 'Do not get angry.'],
  ['کە لە خەو هەستایت بڵێ: سوپاس بۆ ئەو خوایەی دوای خەو زیندووی کردینەوە، و گەڕانەوەمان بۆ لای ئەوە.', 'قلها عندما تستيقظ من النوم.', 'Say it when you wake up: Praise be to Allah, who gave us life again after sleep, and to Him we return.'],
  ['لابردنی شتی ئازاردەر لەسەر ڕێگا خێرە.', 'إبعاد ما يؤذي الناس عن الطريق صدقة.', 'Removing something harmful from the road is charity.'],
  ['لەگەڵ هەموو ناخۆشییەک ئاسانی هەیە.', 'مع كل صعوبة يأتي اليسر.', 'With hardship comes ease.'],
  ['موسڵمان ئەوەیە کە بە زمان و دەستی ئازاری کەس نەدات.', 'المسلم لا يؤذي أحدًا بلسانه ولا بيده.', 'A Muslim does not hurt others with tongue or hand.'],
  ['ئەوەی سوپاسی خەڵک نەکات، سوپاسی خواشی نەکردووە.', 'من لم يشكر الناس لم يشكر الله.', 'Whoever does not thank people has not thanked Allah.'],
  ['ئەگەر سوپاسگوزار بن، زیاترتان پێ دەدەم.', 'إن شكرتم الله زادكم.', 'If you are thankful, I will give you more.'],
  ['کار ئاسان بکەن و قورسی مەکەن. مژدە بدەن و خەڵک دوور مەخەنەوە.', 'سهّلوا على الناس وبشّروهم.', 'Make things easy, not hard. Bring good news and do not drive people away.'],
  ['پاکوخاوێنی نیوەی ئیمانە.', 'النظافة والطهارة نصف الإيمان.', 'Cleanliness is half of faith.'],
  ['خوا لەگەڵ ئارامگراندایە.', 'الله مع من يصبر.', 'Allah is with those who are patient.'],
  ['ئەوەت بۆ براکەت خۆش بوێت کە بۆ خۆت خۆشت دەوێت.', 'أحبّ لأخيك ما تحبه لنفسك.', 'Love for your brother what you love for yourself.'],
  ['سڵاوکردن لە نێوانتاندا بڵاو بکەنەوە.', 'سلّموا بعضكم على بعض كثيرًا.', 'Spread the greeting of peace among you.'],
  ['لەگەڵ دایک و باوکتان چاک بن.', 'أحسنوا إلى آبائكم وأمهاتكم.', 'Be good to your parents.'],
  ['ئەوەی باوەڕی بە خوا و ڕۆژی دوایی هەیە، با قسەی خێر بکات یان بێدەنگ بێت.', 'قل خيرًا أو اسكت.', 'Whoever believes in Allah and the Last Day should say something good or stay silent.'],
  ['کردەوەکان بەپێی نییەتن.', 'الأعمال بحسب النيات.', 'Actions are judged by their intentions.'],
  ['هەر کەسێک بەقەد گەردیلەیەک چاکە بکات، دەیبینێتەوە.', 'من يعمل خيرًا ولو صغيرًا يرَه.', 'Whoever does even an atom’s weight of good will see it.'],
  ['خۆشەویستترین کردەوە لای خوا ئەوەیە کە بەردەوام بێت، با کەمیش بێت.', 'أحب الأعمال إلى الله ما داومت عليه وإن كان قليلًا.', 'The deeds Allah loves most are the regular ones, even if they are small.'],
  ['یادم بکەن، منیش یادتان دەکەم.', 'اذكروا الله يذكركم.', 'Remember Me, and I will remember you.'],
  ['دوو وشەن لەسەر زمان سووک و لە تەرازوودا قورس.', 'كلمتان خفيفتان على اللسان ثقيلتان في الميزان.', 'Two phrases that are light on the tongue and heavy on the scale.'],
  ['لەسەر چاکە و تەقوا هاوکاری یەکتر بکەن.', 'تعاونوا على الخير.', 'Help one another in goodness.'],
  ['خوایە یارمەتیم بدە بۆ یادکردنت، سوپاسکردنت و جوان پەرستنت. لە کۆتایی نوێژدا بیڵێ.', 'ادعُ بها في آخر كل صلاة.', 'O Allah, help me remember You, thank You and worship You well. Say it at the end of every prayer.'],
  ['باوەڕداران برای یەکترن.', 'المؤمنون إخوة.', 'The believers are brothers.'],
]
export const DAILY = texts.daily.map((x, i) => ({ text: x.t, ref: x.r, quran: 'q' in x, mean: MEANS[i] }))
/** The same text for everybody on the same day. */
export const dailyText = (d = new Date()) => DAILY[Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5) % DAILY.length]
