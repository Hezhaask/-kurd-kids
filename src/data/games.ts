import type { Tri } from '../lib/i18n'
import type { Age } from '../lib/util'

export type CatId = 'kurdish' | 'brain' | 'language' | 'math' | 'knowledge' | 'art' | 'faith'
export interface Category { id: CatId; name: Tri; line: Tri; color: string; ink: string }
export const CATEGORIES: Category[] = [
  { id: 'faith', name: ['فێربوونی ئیسلامی', 'أتعلّم ديني', 'Learning Islam'], line: ['قورئان، دەستنوێژ، نوێژ و سیرە', 'القرآن والوضوء والصلاة والسيرة', 'Quran, wudu, prayer and the Prophet’s life'], color: '#5EEAD4', ink: '#134E4A' },
  { id: 'kurdish', name: ['یارییە کوردەوارییەکان', 'ألعاب كردية', 'Kurdish games'], line: ['دامە، گۆرەوی و هەڵماتێن', 'الدامة والجوارب والكرات الزجاجية', 'Dama, socks and marbles'], color: '#FB923C', ink: '#7C2D12' },
  { id: 'brain', name: ['یارییەکانی ژیری', 'ألعاب الذكاء', 'Thinking games'], line: ['مێشکت بخەرە کار', 'شغّل عقلك', 'Put your mind to work'], color: '#38BDF8', ink: '#0C4A6E' },
  { id: 'language', name: ['یاریی زمانی کوردی', 'ألعاب اللغة الكردية', 'Kurdish language'], line: ['پیت، وشە و مەتەڵ', 'حروف وكلمات وألغاز', 'Letters, words and riddles'], color: '#4ADE80', ink: '#14532D' },
  { id: 'math', name: ['یاریی بیرکاری', 'ألعاب الحساب', 'Math games'], line: ['ژمارەکان هاوڕێی تۆن', 'الأرقام أصدقاؤك', 'Numbers are your friends'], color: '#FACC15', ink: '#713F12' },
  { id: 'knowledge', name: ['زانیاری گشتی', 'معلومات عامة', 'General knowledge'], line: ['جیهان بناسە', 'اكتشف العالم', 'Get to know the world'], color: '#C4B5FD', ink: '#4C1D95' },
  { id: 'art', name: ['داهێنان', 'الإبداع', 'Creativity'], line: ['ڕەنگ بکە و دروست بکە', 'لوّن واصنع', 'Color and create'], color: '#FDA4AF', ink: '#881337' },
]

export interface Game {
  id: string
  cat: CatId
  /** Youngest age group the game suits. Younger children still see it, marked with an age. */
  from: Age
  title: Tri
  how: Tri[]
  /** Where the game comes from. Shown before every game in the Kurdish section. */
  origin?: { traditional: boolean; text: Tri }
}

const g = (id: string, cat: CatId, from: Age, title: Tri, how: Tri[], origin?: Game['origin']): Game => ({ id, cat, from, title, how, origin })

export const GAMES: Game[] = [
  g('quran', 'faith', 0, ['لەبەرکردنی سورەتە کورتەکان', 'حفظ قصار السور', 'Memorize short surahs'], [
    ['لە سورەتی ناسەوە دەست پێ بکە. هەر سورەتێک لەبەر بکەیت، سورەتی دواتر دەکرێتەوە.', 'ابدأ بسورة الناس. كل سورة تحفظها تفتح السورة التالية.', 'Start with Surah an-Nas. Each surah you memorize opens the next one.'],
    ['گوێ بگرە، لەبەری بکە، پاشان خۆت تاقی بکەرەوە.', 'استمع، احفظ، ثم اختبر نفسك.', 'Listen, memorize, then test yourself.'],
    ['بۆ گوێگرتن ئینتەرنێت پێویستە.', 'الاستماع يحتاج إلى الإنترنت.', 'Listening needs the internet.'],
  ]),
  g('wudu', 'faith', 0, ['دەستنوێژ هەنگاو بە هەنگاو', 'الوضوء خطوة بخطوة', 'Wudu step by step'], [
    ['٩ هەنگاوەکە یەک بە یەک ببینە.', 'شاهد الخطوات التسع واحدة واحدة.', 'See the nine steps one at a time.'], ['پاشان بڵێ دوای هەر هەنگاوێک چی دێت.', 'ثم قل ماذا يأتي بعد كل خطوة.', 'Then say what comes after each step.']]),
  g('salah', 'faith', 0, ['نوێژ هەنگاو بە هەنگاو', 'الصلاة خطوة بخطوة', 'Prayer step by step'], [
    ['٩ هەنگاوەکە یەک بە یەک ببینە و زیکرەکان فێر ببە.', 'شاهد الخطوات التسع وتعلّم الأذكار.', 'See the nine steps one at a time and learn the words.'], ['پاشان بڵێ دوای هەر هەنگاوێک چی دێت.', 'ثم قل ماذا يأتي بعد كل خطوة.', 'Then say what comes after each step.']]),
  g('adhkar', 'faith', 0, ['وتەکانی نوێژ', 'ما نقوله في الصلاة', 'What we say in prayer'], [
    ['فاتیحە، تەحیات، سەڵاوات و زیکری دوای نوێژ، لەگەڵ واتاکانیان.', 'الفاتحة والتشهد والصلاة على النبي ﷺ وأذكار بعد الصلاة، مع معانيها.', 'Al-Fatiha, the tashahhud, the prayer upon the Prophet ﷺ and the words after prayer, with their meanings.'], ['بیانخوێنەرەوە، پاشان وشەکان بە ڕیز دابنێ.', 'اقرأها، ثم رتّب الكلمات.', 'Read them, then put the words in order.']]),
  g('seerah', 'faith', 0, ['ژیانی پێغەمبەرمان ﷺ', 'سيرة نبينا ﷺ', 'The life of our Prophet ﷺ'], [
    ['١١ چیرۆکی کورت بخوێنەرەوە.', 'اقرأ ١١ قصة قصيرة.', 'Read 11 short stories.'], ['پاشان وەڵامی چەند پرسیارێک بدەرەوە.', 'ثم أجب عن بعض الأسئلة.', 'Then answer a few questions.']]),

  g('dama', 'kurdish', 1, ['دامەی کوردەواری', 'الدامة الكردية', 'Kurdish dama'], [
    ['بەردەکان بەرەو پێش یان لا دەڕۆن، نەک بە لاری.', 'تتحرك الأحجار إلى الأمام أو الجانب، لا بشكل مائل.', 'Stones move forward or sideways, never diagonally.'],
    ['بەسەر بەردی بەرامبەردا باز بدە بۆ خواردنی. ئەگەر بتوانیت بیخۆیت، دەبێت بیخۆیت.', 'اقفز فوق حجر الخصم لتأكله، والأكل إجباري.', 'Jump over a stone to take it. If you can take, you must.'],
    ['بگە کۆتایی تەختەکە تا بەردەکەت ببێتە ئاغا 👑 و بۆ هەموو لایەک بڕوات.', 'أوصل حجرك إلى آخر الرقعة ليصبح آغا 👑 يتحرك في كل اتجاه.', 'Reach the far side and your stone becomes an agha 👑 that glides any distance.'],
  ], { traditional: true, text: ['یارییەکی ڕاستەقینەیە: لە چایخانە و گەڕەکەکانی کوردستاندا بە ٣٢ پووڵ لەسەر ٦٤ خانە دەکرێت. وڵاتانی دراوسێش یاریی دەکەن. یاساکانی ئێرە یاساکانی دامەی ڕاستن (دامەی تورکی).', 'لعبة حقيقية تُلعب في مقاهي كردستان بـ٣٢ حجرًا على ٦٤ مربعًا، وتُعرف أيضًا في البلدان المجاورة. القواعد هنا قواعد الدامة المستقيمة (التركية).', 'A real game, played in teahouses across Kurdistan with 32 pieces on 64 squares and shared with neighbouring countries. The rules here are those of straight (Turkish) dama.'] }),
  g('joraben', 'kurdish', 0, ['گۆرەویبازی', 'لعبة الجوارب', 'The sock game'], [
    ['وەستا مازوویەک لە ژێر گۆرەوییەکدا دەشارێتەوە. باش سەیری دەستی بکە!', 'يخبئ الأسطى حبة بلوط في أحد الجوارب. راقب يده جيدًا!', 'The master hides an oak gall in one sock. Watch the hand closely!'],
    ['«گوڵ» هەڵبژێرە ئەگەر دەزانیت لە کوێیە. یەکەمجار بیدۆزیتەوە: ١٠ خاڵ.', 'اختر «گوڵ» إن عرفت مكانها. من أول مرة: ١٠ نقاط.', 'Pick “Gul” if you know where it is. Right the first time: 10 points.'],
    ['یان «پووچ» هەڵبژێرە و گۆرەوییە بەتاڵەکان لا ببە. وریا بە مازووەکە نەکەیتەوە!', 'أو اختر «پووچ» لإبعاد الجوارب الفارغة، واحذر أن تفتح الجورب الصحيح!', 'Or pick “Puch” to clear empty socks, and be careful not to open the full one!'],
  ], { traditional: true, text: ['یارییەکی ڕاستەقینەی شەوانی زستانە لە کوردستان، بە جۆرابێنیش ناسراوە. بە ٥ جووت گۆرەوی و مازوویەک دەکرێت. ئێمە خاڵەکانمان بۆ منداڵان ئاسانتر کردووە.', 'لعبة حقيقية لليالي الشتاء في كردستان وتُعرف أيضًا بـ«جورابين»، بخمسة أزواج من الجوارب وحبة عفص. بسّطنا النقاط للأطفال.', 'A real winter-night game in Kurdistan, also called Joraben, played with five pairs of socks and an oak gall. We simplified the scoring for children.'] }),
  g('marbles', 'kurdish', 0, ['یاریی کۆڵان: هەڵماتێن', 'لعبة الزقاق: الكرات الزجاجية', 'Alley marbles'], [
    ['پەنجە لەسەر هەڵماتە گەورەکە دابنێ، بۆ دواوە ڕایبکێشە و بەری بدە.', 'اسحب الكرة الكبيرة إلى الخلف ثم اتركها.', 'Pull the big marble back and let go.'],
    ['هەڵماتەکان لە بازنەکە بکە دەرەوە پێش ئەوەی هەوڵەکانت تەواو بن.', 'أخرج الكرات من الدائرة قبل أن تنتهي محاولاتك.', 'Knock the marbles out of the ring before you run out of shots.'],
  ], { traditional: false, text: ['وەشانێکی دیجیتاڵییە لەسەر بیرۆکەی یاریی هەڵمات لە کۆڵانەکان. یاریی هەڵمات لە زۆر وڵاتدا هەیە و یاسای لە شوێنێک بۆ شوێنێک دەگۆڕێت.', 'نسخة رقمية مستوحاة من لعب الكرات الزجاجية في الأزقة. تُلعب في بلدان كثيرة وتختلف قواعدها.', 'A digital version inspired by marbles in the alley. Marbles is played in many countries and local rules differ.'] }),
  g('kmemory', 'kurdish', 0, ['بیرەوەریی کوردی', 'الذاكرة الكردية', 'Kurdish memory'], [
    ['دوو کارت هەڵبگێڕەوە و جووتە وەک یەکەکان بدۆزەرەوە.', 'اقلب بطاقتين وابحث عن المتشابهتين.', 'Turn over two cards and find the pairs.'],
  ], { traditional: false, text: ['یاریی کارتەکە نوێیە، بەڵام وێنەکان لە کلتووری کوردییەوە هاتوون.', 'لعبة البطاقات حديثة، لكن الصور من التراث الكردي.', 'The card game is modern; the pictures come from Kurdish culture.'] }),
  g('wordguess', 'kurdish', 1, ['وشەکە بدۆزەرەوە', 'خمّن الكلمة', 'Guess the Kurdish word'], [
    ['پیت بە پیت وشە کوردییەکە بدۆزەرەوە.', 'اكتشف الكلمة الكردية حرفًا حرفًا.', 'Find the Kurdish word letter by letter.'],
    ['بە هەر هەڵەیەک کەوێک دەفڕێت. پێش ئەوەی هەموویان بفڕن وشەکە تەواو بکە!', 'مع كل خطأ يطير حجل. أكمل الكلمة قبل أن تطير كلها!', 'Each mistake makes a partridge fly off. Finish before they all go!'],
  ], { traditional: false, text: ['یارییەکی نوێیە بە وشەی کوردی.', 'لعبة حديثة بكلمات كردية.', 'A modern game with Kurdish words.'] }),
  g('reflex', 'kurdish', 0, ['یاریی پەنگە: کەوەکە بگرە', 'پەنگە: أمسك الحجل', 'Penge: catch the partridge'], [
    ['کەو کە دەرکەوت، خێرا دەستی لێ بدە.', 'عندما يظهر الحجل المسه بسرعة.', 'When a partridge pops up, tap it fast.'],
    ['دەست لە ڕێوی مەدە!', 'لا تلمس الثعلب!', 'Don’t tap the fox!'],
  ], { traditional: false, text: ['ئەمە یارییەکی نوێیە بۆ خێرایی دەست و چاو. سەرچاوەیەکی باوەڕپێکراومان بۆ یاسای کۆنی «پەنگە» نەدۆزییەوە، بۆیە ناڵێین یارییەکی کۆنە.', 'لعبة حديثة لسرعة اليد والعين. لم نجد مصدرًا موثوقًا لقواعد «پەنگە» القديمة، لذلك لا ندّعي أنها تراثية.', 'A new game for quick eyes and hands. We found no reliable source for old “Penge” rules, so we don’t claim it is traditional.'] }),
  g('memory', 'brain', 0, ['جووتەکان بدۆزەرەوە', 'ابحث عن الأزواج', 'Find the pairs'], [['دوو کارت هەڵبگێڕەوە و جووتەکان بدۆزەرەوە.', 'اقلب بطاقتين وابحث عن المتشابهتين.', 'Turn over two cards and find the pairs.']]),
  g('difference', 'brain', 0, ['جیاوازییەکان', 'اكتشف الفروق', 'Find the difference'], [['لە وێنەی خوارەوە دەست لەو شتانە بدە کە جیاوازن.', 'المس الأشياء المختلفة في الصورة السفلى.', 'Tap what is different in the lower picture.']]),
  g('pattern', 'brain', 0, ['نەخشەکە تەواو بکە', 'أكمل النمط', 'Complete the pattern'], [['سەیری ڕیزەکە بکە، دواتر چی دێت؟', 'انظر إلى الصف: ماذا يأتي بعد ذلك؟', 'Look at the row. What comes next?']]),
  g('puzzle', 'brain', 0, ['پازڵی وێنە', 'أحجية الصورة', 'Picture puzzle'], [['دوو پارچە هەڵبژێرە تا شوێنیان بگۆڕنەوە و وێنەکە ڕێک ببێتەوە.', 'اختر قطعتين لتبديل مكانهما حتى تكتمل الصورة.', 'Pick two pieces to swap them until the picture is whole.']]),
  g('shapes', 'brain', 0, ['سێبەری شێوەکان', 'ظلال الأشكال', 'Shape shadows'], [['کام شێوە لەگەڵ سێبەرەکە دەگونجێت؟', 'أي شكل يطابق الظل؟', 'Which shape fits the shadow?']]),
  g('sequence', 'brain', 1, ['زنجیرەی ژمارە', 'تسلسل الأرقام', 'Number sequences'], [['ژمارە ونبووەکە لە زنجیرەکەدا بدۆزەرەوە.', 'ابحث عن الرقم الناقص في التسلسل.', 'Find the missing number in the row.']]),
  g('sudoku', 'brain', 0, ['سودۆکۆی منداڵان', 'سودوكو الأطفال', 'Kids’ sudoku'], [['هەر نیشانەیەک لە هەر ڕیز، ستوون و چوارگۆشەیەکدا تەنها یەک جار دێت.', 'يظهر كل رمز مرة واحدة فقط في كل صف وعمود ومربع.', 'Each symbol appears once in every row, column and box.'], ['خانەیەکی بەتاڵ هەڵبژێرە، پاشان نیشانەکە دابنێ.', 'اختر خانة فارغة ثم ضع الرمز.', 'Pick an empty cell, then place a symbol.']]),
  g('logic', 'brain', 0, ['کامیان جیاوازە؟', 'أيها مختلف؟', 'Which one doesn’t belong?'], [['یەکێکیان لەگەڵ ئەوانی تر ناگونجێت. بیدۆزەرەوە!', 'واحد منها لا ينتمي إلى البقية. جده!', 'One of them doesn’t belong. Find it!']]),

  g('letters', 'language', 0, ['پیتە کوردییەکان', 'الحروف الكردية', 'Kurdish letters'], [['دەست لە پیتەکان بدە و وشەکانیان ببینە.', 'المس الحروف لترى كلماتها.', 'Tap the letters to see their words.'], ['پاشان پیتەکان بە پەنجە بنووسەوە.', 'ثم اكتب الحروف بإصبعك.', 'Then trace letters with your finger.']]),
  g('letterpic', 'language', 0, ['پیت و وێنە', 'الحرف والصورة', 'Letter and picture'], [['کام وێنە بەو پیتە دەست پێ دەکات؟', 'أي صورة تبدأ بهذا الحرف؟', 'Which picture starts with this letter?']]),
  g('missing', 'language', 1, ['پیتی ونبوو', 'الحرف الناقص', 'Missing letter'], [['وێنەکە ببینە و پیتە ونبووەکە هەڵبژێرە.', 'انظر إلى الصورة واختر الحرف الناقص.', 'Look at the picture and choose the missing letter.']]),
  g('riddles', 'language', 1, ['مەتەڵ: من چیم؟', 'ألغاز: من أنا؟', 'Riddles: what am I?'], [['مەتەڵەکە بخوێنەرەوە و وەڵامەکە بدۆزەرەوە.', 'اقرأ اللغز الكردي وابحث عن الجواب.', 'Read the Kurdish riddle and find the answer.']]),
  g('meanings', 'language', 1, ['وشە و مانا', 'الكلمة والمعنى', 'Words and meanings'], [['وشەیەک هەڵبژێرە، پاشان مانا ڕاستەکەی.', 'اختر كلمة ثم معناها الصحيح.', 'Pick a word, then its meaning.']]),
  g('arrange', 'language', 1, ['پیتەکان ڕێک بخە', 'رتّب الحروف', 'Arrange the letters'], [['بە ڕیز دەست لە پیتەکان بدە تا ناوی وێنەکە دروست ببێت.', 'المس الحروف بالترتيب لتكوّن اسم الصورة.', 'Tap the letters in order to spell the picture’s name.']]),
  g('vocab', 'language', 0, ['فەرهەنگی وێنەیی', 'مفردات مصورة', 'Picture words'], [['وشەکە بخوێنەرەوە و وێنە ڕاستەکە هەڵبژێرە.', 'اقرأ الكلمة واختر الصورة الصحيحة.', 'Read the word and choose the right picture.']]),

  g('story', 'language', 2, ['چیرۆک و تێگەیشتن', 'قصة وفهم', 'Read and understand'], [['چیرۆکێکی کورت بە کوردی بخوێنەرەوە.', 'اقرأ قصة قصيرة بالكردية.', 'Read a short story in Kurdish.'], ['پاشان وەڵامی پرسیارەکان بدەرەوە.', 'ثم أجب عن الأسئلة.', 'Then answer the questions.']]),
  g('grammar', 'language', 2, ['ڕێزمانی کوردی', 'قواعد الكردية', 'Kurdish grammar'], [['ناو، کردار، ئاوەڵناو، کۆ و کاتەکان بناسە.', 'تعرّف على الاسم والفعل والصفة والجمع والأزمنة.', 'Find nouns, verbs, adjectives, plurals and tenses.'], ['دوای هەر وەڵامێک هۆکارەکەی دەنووسرێت.', 'بعد كل جواب ترى السبب.', 'After each answer you see why.']]),
  g('add', 'math', 0, ['کۆکردنەوە', 'الجمع', 'Addition'], [['هەردوو ژمارەکە کۆ بکەرەوە.', 'اجمع العددين.', 'Add the two numbers.']]),
  g('sub', 'math', 0, ['لێدەرکردن', 'الطرح', 'Subtraction'], [['چەند دەمێنێتەوە؟', 'كم يبقى؟', 'How many are left?']]),
  g('mul', 'math', 1, ['لێکدان', 'الضرب', 'Multiplication'], [['کۆمەڵەکان بژمێرە و لێکیان بدە.', 'عُدّ المجموعات ثم اضرب.', 'Count the groups and multiply.']]),
  g('div', 'math', 1, ['دابەشکردن', 'القسمة', 'Division'], [['بە یەکسانی دابەشی بکە.', 'قسّم بالتساوي.', 'Share equally.']]),
  g('numbers', 'math', 0, ['بڵقی ژمارەکان', 'فقاعات الأرقام', 'Number bubbles'], [['هەموو ئەو بڵقانە بتەقێنە کە ژمارە داواکراوەکەیان تێدایە.', 'فرقع كل الفقاعات التي تحمل الرقم المطلوب.', 'Pop every bubble that shows the number you’re asked for.']]),
  g('counting', 'math', 0, ['بیژمێرە', 'عُدّ', 'Count them'], [['چەند دانە دەبینیت؟', 'كم عددها؟', 'How many can you see?']]),
  g('challenge', 'math', 1, ['پێشبڕکێی بیرکاری', 'سباق الحساب', 'Math race'], [['لە یەک خولەکدا چەندت پێ دەکرێت وەڵامی ڕاست بدەرەوە.', 'أجب عن أكبر عدد ممكن خلال دقيقة.', 'Answer as many as you can in one minute.'], ['بە هەر وەڵامێکی ڕاست بزنەکە بەرز دەبێتەوە بۆ لووتکە.', 'مع كل إجابة صحيحة يصعد الماعز نحو القمة.', 'Each right answer takes the goat up the mountain.']]),

  g('wordmath', 'math', 2, ['بیرکاریی ڕۆژانە', 'مسائل من الحياة', 'Everyday word problems'], [['پرسیارەکە بە وردی بخوێنەرەوە.', 'اقرأ المسألة جيدًا.', 'Read the problem carefully.'], ['دوو هەنگاوی دەوێت. کاغەز و پێنووس بەکاربهێنە.', 'تحتاج إلى خطوتين. استخدم ورقة وقلمًا.', 'It takes two steps. Use paper and a pencil.']]),
  g('animals', 'knowledge', 0, ['ئاژەڵەکان', 'الحيوانات', 'Animals'], [['پرسیارەکە بخوێنەرەوە و وەڵام هەڵبژێرە.', 'اقرأ السؤال واختر الجواب.', 'Read the question and pick an answer.']]),
  g('nature', 'knowledge', 0, ['سروشت', 'الطبيعة', 'Nature'], [['پرسیارەکە بخوێنەرەوە و وەڵام هەڵبژێرە.', 'اقرأ السؤال واختر الجواب.', 'Read the question and pick an answer.']]),
  g('geo', 'knowledge', 1, ['جوگرافیای کوردستان', 'جغرافيا كردستان', 'Geography of Kurdistan'], [['شار، چیا و ڕووبارەکانی کوردستان بناسە.', 'تعرّف على مدن كردستان وجبالها وأنهارها.', 'Get to know Kurdistan’s cities, mountains and rivers.']]),
  g('science', 'knowledge', 1, ['زانستی منداڵان', 'علوم للأطفال', 'Science for kids'], [['پرسیارەکە بخوێنەرەوە و وەڵام هەڵبژێرە.', 'اقرأ السؤال واختر الجواب.', 'Read the question and pick an answer.']]),
  g('colors', 'knowledge', 0, ['ڕەنگ و شێوە', 'الألوان والأشكال', 'Colors and shapes'], [['ڕەنگ یان شێوە داواکراوەکە بدۆزەرەوە.', 'ابحث عن اللون أو الشكل المطلوب.', 'Find the color or shape you’re asked for.']]),
  g('islam', 'knowledge', 0, ['ئیسلام و ڕەوشت', 'الإسلام والأخلاق', 'Islam and good manners'], [['زانیاری ئیسلامی و ڕەوشتی جوان فێر ببە.', 'تعلّم معلومات إسلامية وأخلاقًا حسنة.', 'Learn about Islam and good manners.']]),

  g('coloring', 'art', 0, ['کتێبی ڕەنگکردن', 'كتاب التلوين', 'Coloring book'], [['ڕەنگێک هەڵبژێرە و دەست لە وێنەکە بدە.', 'اختر لونًا والمس الصورة.', 'Pick a color and tap the picture.']]),
  g('draw', 'art', 0, ['قەڵەمی جادوویی', 'القلم السحري', 'Magic pencil'], [['بە پەنجەت وێنە بکێشە. تا ٨ قەڵەم لە ڕەنگی جیاواز هەیە.', 'ارسم بإصبعك بثمانية ألوان.', 'Draw with your finger in eight colors.']]),
  g('mirror', 'art', 0, ['نیوەی تری وێنەکە', 'النصف الآخر', 'The other half'], [['نیوەی بەتاڵ وەک ئاوێنە پڕ بکەرەوە.', 'املأ النصف الفارغ كأنه مرآة.', 'Fill the empty half like a mirror.']]),
  g('kilim', 'art', 0, ['بەڕەی خۆم', 'بساطي', 'My own kilim'], [['خانەکان ڕەنگ بکە، نەخشەکە خۆی لە چوار لاوە دووبارە دەبێتەوە.', 'لوّن الخانات فيتكرر النقش من الجهات الأربع.', 'Color the squares and the pattern repeats on all four sides.']]),
  g('character', 'art', 0, ['کەسایەتیی خۆم', 'شخصيتي', 'My character'], [['ڕوو، قژ و جلی کوردی هەڵبژێرە.', 'اختر الوجه والشعر والزي الكردي.', 'Choose a face, hair and Kurdish clothes.']]),
]
export const gameById = (id: string) => GAMES.find((x) => x.id === id)
export const catById = (id: string) => CATEGORIES.find((c) => c.id === id)!
