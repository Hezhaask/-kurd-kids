import type { Tri } from '../lib/i18n'

export interface Step { title: Tri; line?: Tri; /** Words to say, always in Arabic */ say?: string; times?: number }

/** Pictures: img/step-wudu-<n>.webp. The words after wudu: Sahih Muslim 234. */
export const WUDU: Step[] = [
  { title: ['شتنی دەستەکان', 'غسل الكفين', 'Wash your hands'], line: ['لە دڵتەوە نیەت بهێنە و بڵێ:', 'انوِ بقلبك وقل:', 'Make the intention in your heart and say:'], say: 'بِسْمِ اللَّهِ', times: 3 },
  { title: ['شتنی دەم', 'المضمضة', 'Rinse your mouth'], line: ['ئاو لە دەمتدا بگێڕە و فڕێی بدە.', 'أدر الماء في فمك ثم أخرجه.', 'Swirl water in your mouth, then spit it out.'], times: 3 },
  { title: ['شتنی لووت', 'الاستنشاق', 'Rinse your nose'], line: ['بە هێواشی ئاو بخەرە لووتت و دەریبکە.', 'استنشق الماء بلطف ثم أخرجه.', 'Gently draw in a little water, then blow it out.'], times: 3 },
  { title: ['شتنی دەموچاو', 'غسل الوجه', 'Wash your face'], line: ['لە سەرووی نێوچاوانەوە تا ژێر چەناگە، و لە گوێوە تا گوێ.', 'من أعلى الجبهة إلى أسفل الذقن، ومن الأذن إلى الأذن.', 'From the top of the forehead to below the chin, and from ear to ear.'], times: 3 },
  { title: ['شتنی دەستەکان تا ئانیشک', 'غسل اليدين إلى المرفقين', 'Wash your arms to the elbows'], line: ['سەرەتا دەستی ڕاست، پاشان دەستی چەپ.', 'اليمنى أولًا ثم اليسرى.', 'The right arm first, then the left.'], times: 3 },
  { title: ['مەسحی سەر', 'مسح الرأس', 'Wipe your head'], line: ['دەستی تەڕ بەسەر سەرتدا بهێنە.', 'امسح رأسك بيديك المبللتين.', 'Pass your wet hands over your head.'], times: 1 },
  { title: ['مەسحی گوێچکەکان', 'مسح الأذنين', 'Wipe your ears'], line: ['ناوەوە و دەرەوەی گوێچکەکانت بسڕە.', 'امسح باطن أذنيك وظاهرهما.', 'Wipe the inside and the back of your ears.'], times: 1 },
  { title: ['شتنی پێیەکان تا گوێزینگ', 'غسل القدمين إلى الكعبين', 'Wash your feet to the ankles'], line: ['سەرەتا پێی ڕاست، پاشان پێی چەپ. نێوان پەنجەکانیش بشۆ.', 'اليمنى أولًا ثم اليسرى، وبين الأصابع أيضًا.', 'The right foot first, then the left, and between the toes.'], times: 3 },
  { title: ['دوعای دوای دەستنوێژ', 'الدعاء بعد الوضوء', 'The words after wudu'], say: 'أَشْهَدُ أَنْ لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، وَأَشْهَدُ أَنَّ مُحَمَّدًا عَبْدُهُ وَرَسُولُهُ' },
]

/** Pictures: img/step-salah-<n>.webp. Words: Bukhari 789; Ibn Majah 888, 890 and 897. */
export const SALAH: Step[] = [
  { title: ['ڕاوەستان ڕووەو قیبلە', 'الوقوف نحو القبلة', 'Stand facing the qibla'], line: ['لە دڵتەوە نیەتی ئەو نوێژە بهێنە کە دەیکەیت.', 'انوِ بقلبك الصلاة التي ستصليها.', 'In your heart, intend the prayer you are about to pray.'] },
  { title: ['تەکبیرەی ئیحرام', 'تكبيرة الإحرام', 'The opening takbir'], line: ['دەستەکانت بەرز بکەرەوە و بڵێ:', 'ارفع يديك وقل:', 'Raise your hands and say:'], say: 'اللَّهُ أَكْبَرُ' },
  { title: ['خوێندنی فاتیحە', 'قراءة الفاتحة', 'Recite al-Fatiha'], line: ['سورەتی فاتیحە بخوێنە، پاشان سورەتێکی کورت.', 'اقرأ سورة الفاتحة ثم سورة قصيرة.', 'Recite Surah al-Fatiha, then a short surah.'] },
  { title: ['ڕکوع', 'الركوع', 'Bow (ruku)'], line: ['بڵێ «الله أكبر» و بچەمێرەوە، دەستەکانت لەسەر ئەژنۆکانت بن و پشتت ڕاست بێت. پاشان بڵێ:', 'قل «الله أكبر» وانحنِ، ويداك على ركبتيك وظهرك مستقيم. ثم قل:', 'Say “Allahu akbar” and bow, hands on your knees and back straight. Then say:'], say: 'سُبْحَانَ رَبِّيَ الْعَظِيمِ', times: 3 },
  { title: ['ڕاستبوونەوە لە ڕکوع', 'الرفع من الركوع', 'Stand up from bowing'], line: ['ڕاست ببەرەوە و بڵێ:', 'ارفع واعتدل وقل:', 'Stand up straight and say:'], say: 'سَمِعَ اللَّهُ لِمَنْ حَمِدَهُ، رَبَّنَا وَلَكَ الْحَمْدُ' },
  { title: ['سوجدەی یەکەم', 'السجدة الأولى', 'First prostration'], line: ['بڵێ «الله أكبر» و بچۆ سوجدە: نێوچاوان و لووت، دەستەکان، ئەژنۆکان و پەنجەی پێیەکانت لەسەر زەوی بن. پاشان بڵێ:', 'قل «الله أكبر» واسجد: الجبهة والأنف واليدان والركبتان وأصابع القدمين على الأرض. ثم قل:', 'Say “Allahu akbar” and prostrate: forehead and nose, hands, knees and toes on the ground. Then say:'], say: 'سُبْحَانَ رَبِّيَ الْأَعْلَى', times: 3 },
  { title: ['دانیشتن لە نێوان دوو سوجدەدا', 'الجلوس بين السجدتين', 'Sit between the two prostrations'], line: ['بڵێ «الله أكبر» و بە هێمنی دابنیشە، پاشان بڵێ:', 'قل «الله أكبر» واجلس مطمئنًا، ثم قل:', 'Say “Allahu akbar” and sit calmly, then say:'], say: 'رَبِّ اغْفِرْ لِي' },
  { title: ['سوجدەی دووەم', 'السجدة الثانية', 'Second prostration'], line: ['وەک سوجدەی یەکەم. ڕکاتێکت تەواو کرد! بۆ ڕکاتی داهاتوو هەستەوە.', 'مثل السجدة الأولى. أتممت ركعة! قم إلى الركعة التالية.', 'The same as the first. That is one rak‘ah! Stand up for the next one.'], say: 'سُبْحَانَ رَبِّيَ الْأَعْلَى', times: 3 },
  { title: ['تەحیات و سەلامدانەوە', 'التشهد والتسليم', 'Tashahhud and salam'], line: ['لە کۆتایی نوێژەکەدا دابنیشە، تەحیات و سەڵاوات بخوێنە، پاشان بۆ لای ڕاست و لای چەپ سەلام بدەرەوە:', 'في آخر الصلاة اجلس واقرأ التشهد والصلاة على النبي ﷺ، ثم سلّم يمينًا ويسارًا:', 'At the end of the prayer, sit and recite the tashahhud and the prayer upon the Prophet ﷺ, then give salam to the right and to the left:'], say: 'السَّلَامُ عَلَيْكُمْ وَرَحْمَةُ اللَّهِ' },
]
export const RAKAHS: { name: Tri; n: number }[] = [
  { name: ['بەیانی', 'الفجر', 'Fajr'], n: 2 }, { name: ['نیوەڕۆ', 'الظهر', 'Dhuhr'], n: 4 }, { name: ['عەسر', 'العصر', 'Asr'], n: 4 }, { name: ['ئێوارە', 'المغرب', 'Maghrib'], n: 3 }, { name: ['خەوتنان', 'العشاء', 'Isha'], n: 4 },
]

export interface Story { title: Tri; text: Tri; /** Quoted words, always in Arabic */ say?: string; ref?: Tri }
/**
 * The life of the Prophet ﷺ in eleven short cards. Pictures never show him, his family or his companions.
 * Sources: the hadiths named on the cards, and the dated summary of al-Azhar's Islamic Research Academy.
 */
export const SEERAH: Story[] = [
  { title: ['لەدایکبوون', 'المولد', 'His birth'], text: ['پێغەمبەرمان محەممەد ﷺ لە شاری مەککە لەدایک بوو، لە ساڵی فیلدا. باوکی، عەبدوڵڵا، پێش لەدایکبوونی کۆچی دوایی کردبوو.', 'وُلد نبينا محمد ﷺ في مكة عام الفيل، وكان أبوه عبد الله قد توفي قبل ولادته.', 'Our Prophet Muhammad ﷺ was born in Makkah in the Year of the Elephant. His father, Abdullah, had died before he was born.'] },
  { title: ['منداڵی', 'الطفولة', 'His childhood'], text: ['حەلیمەی سەعدیە شیری پێدا. لە تەمەنی ٦ ساڵیدا دایکی، ئامینە، کۆچی دوایی کرد. باپیری و پاشان ئەبو تالیبی مامی بەخێویان کرد.', 'أرضعته حليمة السعدية. توفيت أمه آمنة وهو في السادسة، فكفله جده ثم عمه أبو طالب.', 'Halimah al-Sa‘diyyah nursed him. When he was 6 his mother, Aminah, died. His grandfather and then his uncle Abu Talib took care of him.'] },
  { title: ['ڕاستگۆ و دەستپاک', 'الصادق الأمين', 'Honest and trusted'], text: ['لە گەنجیدا شوانی دەکرد، پاشان بازرگانی. ئەوەندە ڕاستگۆ بوو خەڵک پێیان دەگوت «ئەمین». لە تەمەنی ٢٥ ساڵیدا خەدیجەی خواستەوە.', 'رعى الغنم في شبابه ثم عمل بالتجارة. ولصدقه سماه الناس «الأمين». تزوج خديجة وعمره ٢٥ سنة.', 'He looked after sheep, then became a trader. He was so honest that people called him al-Amin, the trustworthy. At 25 he married Khadijah.'], ref: ['شوانی: بوخاری ٢٢٦٢', 'رعي الغنم: البخاري ٢٢٦٢', 'Shepherding: Bukhari 2262'] },
  { title: ['یەکەم وەحی', 'أول الوحي', 'The first revelation'], text: ['لە تەمەنی ٤٠ ساڵیدا، لە ئەشکەوتی حیرا، جوبرەئیل یەکەم وەحیی بۆ هێنا. یەکەم وشەی ئەوە بوو: بخوێنە!', 'في الأربعين من عمره، في غار حراء، جاءه جبريل بأول الوحي. وكانت أول كلمة: اقرأ!', 'When he was 40, in the cave of Hira, Jibril brought him the first revelation. Its first word was: Read!'], say: 'ٱقۡرَأۡ', ref: ['بوخاری ٣', 'البخاري ٣', 'Bukhari 3'] },
  { title: ['بانگەواز لە مەککە', 'الدعوة في مكة', 'Calling people in Makkah'], text: ['١٣ ساڵ لە مەککە خەڵکی بۆ پەرستنی تەنها خوا بانگ کرد. ئازاریان دا، بەڵام ئەو ئارامی گرت.', 'دعا الناس في مكة إلى عبادة الله وحده ثلاث عشرة سنة. آذوه فصبر.', 'For 13 years in Makkah he called people to worship Allah alone. They hurt him, but he was patient.'], ref: ['بوخاری ٣٩٠٢', 'البخاري ٣٩٠٢', 'Bukhari 3902'] },
  { title: ['ئیسرا و میعراج', 'الإسراء والمعراج', 'The Night Journey'], text: ['لە شەوێکدا لە مەککەوە بۆ مزگەوتی ئەقسا برا، پاشان بۆ ئاسمانەکان بەرز کرایەوە. لەو شەوەدا پێنج نوێژەکە فەرز کران.', 'في ليلة واحدة أُسري به من مكة إلى المسجد الأقصى ثم عُرج به إلى السماء، وفُرضت الصلوات الخمس.', 'In one night he was taken from Makkah to al-Aqsa Mosque, then raised to the heavens. That night the five prayers were made a duty.'], ref: ['سورەتی ئیسرا ١، بوخاری ٣٤٩', 'الإسراء ١، البخاري ٣٤٩', 'Quran 17:1, Bukhari 349'] },
  { title: ['کۆچ بۆ مەدینە', 'الهجرة إلى المدينة', 'The Hijrah'], text: ['لەگەڵ ئەبوبەکری هاوڕێیدا بەرەو مەدینە کۆچی کرد. لە ڕێگادا لە ئەشکەوتی سەوردا خۆیان شاردەوە و خوا پاراستنی.', 'هاجر إلى المدينة مع صاحبه أبي بكر، واختبآ في غار ثور فحفظهما الله.', 'He travelled to Madinah with his friend Abu Bakr. On the way they hid in the cave of Thawr, and Allah protected them.'], ref: ['سورەتی تەوبە ٤٠، بوخاری ٣٩٠٥', 'التوبة ٤٠، البخاري ٣٩٠٥', 'Quran 9:40, Bukhari 3905'] },
  { title: ['ژیان لە مەدینە', 'في المدينة', 'Life in Madinah'], text: ['لە مەدینە مزگەوتی دروست کرد و موسڵمانانی کرد بە برای یەکتر.', 'بنى المسجد في المدينة وآخى بين المسلمين.', 'In Madinah he built his mosque and made the Muslims brothers to one another.'] },
  { title: ['فەتحی مەککە', 'فتح مكة', 'The return to Makkah'], text: ['لە ساڵی ٨ی کۆچیدا گەڕایەوە مەککە. کەعبەی لە بتەکان پاک کردەوە و لێبوردەیی بەرامبەر خەڵکەکە نیشان دا.', 'في السنة الثامنة للهجرة عاد إلى مكة، فطهّر الكعبة من الأصنام وعفا عن أهلها.', 'In the 8th year after the Hijrah he returned to Makkah. He cleared the idols from the Kaaba and showed its people forgiveness.'] },
  { title: ['ڕەوشتی جوانی', 'أخلاقه', 'His beautiful character'], text: ['منداڵانی خۆش دەویست. جارێک حەسەنی کوڕەزای ماچ کرد و فەرمووی: ئەوەی بەزەیی نەبێت، بەزەیی پێدا نایەتەوە.', 'كان يحب الأطفال. قبّل حفيده الحسن مرة وقال:', 'He loved children. Once he kissed his grandson al-Hasan and said that whoever shows no mercy will be shown none.'], say: 'مَنْ لَا يَرْحَمُ لَا يُرْحَمُ', ref: ['بوخاری ٥٩٩٧', 'البخاري ٥٩٩٧', 'Bukhari 5997'] },
  { title: ['ماڵئاوایی', 'الوداع', 'Farewell'], text: ['لە ساڵی ١٠ی کۆچیدا حەجی ماڵئاوایی کرد. ساڵی دواتر، لە تەمەنی ٦٣ ساڵیدا، لە مەدینە کۆچی دوایی کرد. دروود و سەلامی خوای لەسەر بێت.', 'حج حجة الوداع في السنة العاشرة، وفي السنة التالية توفي في المدينة وعمره ٦٣ سنة. صلى الله عليه وسلم.', 'In the 10th year he made his farewell pilgrimage. The next year, at the age of 63, he died in Madinah. Peace and blessings be upon him.'], ref: ['بوخاری ٣٩٠٢', 'البخاري ٣٩٠٢', 'Bukhari 3902'] },
]
/** First option is right. */
export const SEERAH_QUIZ: { lv: 0 | 1 | 2; q: Tri; o: Tri[] }[] = [
  { lv: 0, q: ['پێغەمبەرمان ﷺ لە کام شار لەدایک بوو؟', 'في أي مدينة وُلد نبينا ﷺ؟', 'In which city was our Prophet ﷺ born?'], o: [['مەککە', 'مكة', 'Makkah'], ['مەدینە', 'المدينة', 'Madinah'], ['هەولێر', 'أربيل', 'Erbil']] },
  { lv: 0, q: ['خەڵک بەهۆی ڕاستگۆییەوە چییان پێ دەگوت؟', 'بماذا لقبه الناس لصدقه؟', 'What did people call him because he was honest?'], o: [['ئەمین', 'الأمين', 'Al-Amin'], ['بازرگان', 'التاجر', 'The trader'], ['شوان', 'الراعي', 'The shepherd']] },
  { lv: 0, q: ['یەکەم وشەی وەحی چی بوو؟', 'ما أول كلمة نزل بها الوحي؟', 'What was the first word of the revelation?'], o: [['بخوێنە', 'اقرأ', 'Read'], ['بنووسە', 'اكتب', 'Write'], ['بڕۆ', 'اذهب', 'Go']] },
  { lv: 0, q: ['لە شەوی میعراجدا چەند نوێژ فەرز کرا؟', 'كم صلاة فُرضت ليلة المعراج؟', 'How many prayers became a duty that night?'], o: [['٥', '٥', '5'], ['٣', '٣', '3'], ['٧', '٧', '7']] },
  { lv: 1, q: ['ناوی دایکی پێغەمبەر ﷺ چی بوو؟', 'ما اسم أم النبي ﷺ؟', 'What was his mother’s name?'], o: [['ئامینە', 'آمنة', 'Aminah'], ['خەدیجە', 'خديجة', 'Khadijah'], ['حەلیمە', 'حليمة', 'Halimah']] },
  { lv: 1, q: ['یەکەم وەحی لە کوێ هات؟', 'أين نزل أول الوحي؟', 'Where did the first revelation come?'], o: [['ئەشکەوتی حیرا', 'غار حراء', 'The cave of Hira'], ['ئەشکەوتی سەور', 'غار ثور', 'The cave of Thawr'], ['مزگەوتی ئەقسا', 'المسجد الأقصى', 'Al-Aqsa Mosque']] },
  { lv: 1, q: ['کێ لەگەڵیدا کۆچی کرد؟', 'من هاجر معه؟', 'Who travelled with him on the Hijrah?'], o: [['ئەبوبەکر', 'أبو بكر', 'Abu Bakr'], ['ئەبو تالیب', 'أبو طالب', 'Abu Talib'], ['عەبدوڵڵا', 'عبد الله', 'Abdullah']] },
  { lv: 1, q: ['چەند ساڵ لە مەککە بانگەوازی کرد؟', 'كم سنة دعا في مكة؟', 'For how many years did he call people in Makkah?'], o: [['١٣', '١٣', '13'], ['٣', '٣', '3'], ['٤٠', '٤٠', '40']] },
  { lv: 2, q: ['لە چەند ساڵیدا وەحیی بۆ هات؟', 'كم كان عمره عند نزول الوحي؟', 'How old was he when the revelation came?'], o: [['٤٠', '٤٠', '40'], ['٢٥', '٢٥', '25'], ['٦٣', '٦٣', '63']] },
  { lv: 2, q: ['فەتحی مەککە لە کام ساڵی کۆچیدا بوو؟', 'في أي سنة هجرية كان فتح مكة؟', 'In which year of the Hijrah did he return to Makkah?'], o: [['٨', '٨', '8'], ['١', '١', '1'], ['١٠', '١٠', '10']] },
  { lv: 2, q: ['لە چەند ساڵیدا کۆچی دوایی کرد؟', 'كم كان عمره عند وفاته؟', 'How old was he when he died?'], o: [['٦٣', '٦٣', '63'], ['٤٠', '٤٠', '40'], ['٧٣', '٧٣', '73']] },
]
