import { useEffect, useRef, useState } from 'react'
import { Printer, Share2 } from 'lucide-react'
import { CATEGORIES, GAMES } from '../data/games'
import { SURAHS } from '../data/quran'
import { useT, type Tri } from '../lib/i18n'
import { useProfile, type Profile } from '../lib/store'
import { shareFile } from '../lib/backup'
import { play } from '../lib/sound'
import { dayKey } from '../lib/util'
import { pic } from '../art/pic'
import { PageTitle } from '../components/ui'

interface Award { id: string; name: Tri; text: Tri }
/** What a child has really earned. Nothing appears here that was not done in the app. */
export function awards(p: Profile): Award[] {
  const out: Award[] = []
  const got = SURAHS.filter((s) => p.surahs?.[s.n]), k = got.length
  if (k) {
    const names = got.map((s) => s.name).join('، ')
    out.push({ id: 'surah', name: ['لەبەرکردنی قورئان', 'حفظ القرآن', 'Quran memorization'], text: k === SURAHS.length ? ['هەر ٢٢ سورەتەکەی لە الناسەوە تا الضحى لەبەر کرد', 'حفظ السور الـ٢٢ من الناس إلى الضحى', 'memorized all 22 surahs from an-Nas to ad-Duha'] : [`${k} سورەتی لە جوزی عەممە لەبەر کرد: ${names}`, `حفظ ${k} من سور جزء عمّ: ${names}`, `memorized ${k} ${k === 1 ? 'surah' : 'surahs'} of Juz Amma: ${names}`] })
  }
  if (p.best.wudu && p.best.salah) out.push({ id: 'salah', name: ['دەستنوێژ و نوێژ', 'الوضوء والصلاة', 'Wudu and prayer'], text: ['هەنگاوەکانی دەستنوێژ و نوێژ فێر بوو', 'تعلّم خطوات الوضوء والصلاة', 'learned the steps of wudu and prayer'] })
  for (const c of CATEGORIES) if (GAMES.filter((g) => g.cat === c.id && g.from <= p.age).every((g) => p.best[g.id])) out.push({ id: c.id, name: c.name, text: [`هەموو یارییەکانی بەشی «${c.name[0]}»ی تەواو کرد`, `أكمل كل ألعاب قسم «${c.name[1]}»`, `finished every game in “${c.name[2]}”`] })
  return out
}
const T = {
  title: ['بڕوانامە', 'الشهادة', 'Certificate'],
  head: ['بڕوانامەی ڕێزلێنان', 'شهادة تقدير', 'Certificate of achievement'],
  given: ['ئەم بڕوانامەیە دەدرێت بە', 'تُمنح هذه الشهادة إلى', 'This certificate is presented to'],
  because: ['چونکە', 'لأنه', 'who'],
  proud: ['دەستخۆش! بەردەوام بە.', 'أحسنت! واصل.', 'Well done! Keep going.'],
  child: ['ناوی منداڵ', 'اسم الطفل', 'Child’s name'], from: ['ناوی قوتابخانە یان بنکە (هەڵبژاردەیی)', 'اسم المدرسة أو المركز (اختياري)', 'School or centre (optional)'],
  note: ['ئەم ناوانە پاشەکەوت ناکرێن.', 'لا تُحفظ هذه الأسماء.', 'These names are not saved.'],
  sign: ['واژۆ', 'التوقيع', 'Signature'], date: ['بەروار', 'التاريخ', 'Date'],
  print: ['چاپکردن', 'طباعة', 'Print'], share: ['هەڵگرتن یان ناردنی وێنە', 'احفظ الصورة أو أرسلها', 'Save or send picture'],
  none: ['هێشتا بڕوانامەیەک نییە. سورەتێک لەبەر بکە، دەستنوێژ و نوێژ فێر ببە، یان هەموو یارییەکانی بەشێک تەواو بکە.', 'لا توجد شهادة بعد. احفظ سورة، أو تعلّم الوضوء والصلاة، أو أكمل كل ألعاب أحد الأقسام.', 'No certificate yet. Memorize a surah, learn wudu and prayer, or finish every game in one section.'],
  pick: ['بۆ چی؟', 'عن ماذا؟', 'What for?'],
} satisfies Record<string, Tri>

const W = 2480, H = 1754 // A4 on its side at 212 dots per inch
const load = (src?: string) => new Promise<HTMLImageElement | null>((r) => { if (!src) return r(null); const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = src })
async function draw(c: HTMLCanvasElement, o: { rtl: boolean; head: string; given: string; name: string; text: string; proud: string; from: string; sign: string; date: string }) {
  const kufi = '"Noto Kufi Arabic Variable"', sans = '"Noto Sans Arabic Variable"'
  await Promise.all([`800 90px ${kufi}`, `500 60px ${sans}`].map((f) => document.fonts.load(f, 'ئا aA')))
  const [bird, medal] = await Promise.all([load(pic('qaspa')), load(pic('medal'))])
  const g = c.getContext('2d')!; c.width = W; c.height = H
  g.fillStyle = '#fffdf5'; g.fillRect(0, 0, W, H)
  g.fillStyle = '#14532d'; g.fillRect(0, 0, W, H); g.fillStyle = '#d9a326'; g.fillRect(56, 56, W - 112, H - 112); g.fillStyle = '#fffdf5'; g.fillRect(70, 70, W - 140, H - 140)
  // A kilim row of diamonds along the frame
  const gem = (x: number, y: number, r: number, f: string) => { g.fillStyle = f; g.beginPath(); g.moveTo(x, y - r); g.lineTo(x + r, y); g.lineTo(x, y + r); g.lineTo(x - r, y); g.fill() }
  const row = ['#facc15', '#dc2626', '#fffdf5']
  for (let i = 0; i <= 44; i++) { const x = 28 + (i * (W - 56)) / 44; gem(x, 28, 17, row[i % 3]); gem(x, H - 28, 17, row[i % 3]) }
  for (let i = 1; i < 31; i++) { const y = 28 + (i * (H - 56)) / 31; gem(28, y, 17, row[i % 3]); gem(W - 28, y, 17, row[i % 3]) }
  for (const [x, y] of [[70, 70], [W - 70, 70], [70, H - 70], [W - 70, H - 70]]) { gem(x, y, 92, '#14532d'); gem(x, y, 64, '#d9a326'); gem(x, y, 34, '#fffdf5') }
  g.direction = o.rtl ? 'rtl' : 'ltr'; g.textAlign = 'center'; g.textBaseline = 'alphabetic'
  const line = (s: string, y: number, size: number, font: string, color: string, weight = 500, max = W - 420) => { let z = size; do { g.font = `${weight} ${z}px ${font}`; z -= 4 } while (g.measureText(s).width > max && z > 30); g.fillStyle = color; g.fillText(s, W / 2, y) }
  line(o.head, 330, 150, kufi, '#14532d', 800); gem(W / 2, 420, 16, '#d9a326'); g.fillStyle = '#d9a326'; g.fillRect(W / 2 - 420, 417, 370, 6); g.fillRect(W / 2 + 50, 417, 370, 6)
  line(o.given, 560, 62, sans, '#4b5f55'); line(o.name || '…………………………', 740, 140, kufi, '#b4530a', 800)
  // The reason, in up to three lines
  g.font = `600 64px ${sans}`; const words = o.text.split(' '), lines: string[] = []; let cur = ''
  for (const w of words) { const next = cur ? `${cur} ${w}` : w; if (g.measureText(next).width > W - 760 && cur) { lines.push(cur); cur = w } else cur = next }
  lines.push(cur); const size = lines.length > 3 ? 46 : 64
  if (lines.length > 3) { g.font = `600 ${size}px ${sans}`; lines.length = 0; cur = ''; for (const w of words) { const next = cur ? `${cur} ${w}` : w; if (g.measureText(next).width > W - 700 && cur) { lines.push(cur); cur = w } else cur = next } lines.push(cur) }
  lines.forEach((s, i) => line(s, 890 + i * size * 1.65, size, sans, '#14352a', 600, W - 640))
  line(o.proud, 1270, 66, kufi, '#14532d', 700)
  if (bird) g.drawImage(bird, 170, 980, 380, (380 * bird.height) / bird.width); if (medal) { const h = 400, w = (h * medal.width) / medal.height; g.drawImage(medal, W - 190 - w, 990, w, h) }
  if (o.from) line(o.from, 1420, 62, kufi, '#4b5f55', 700, W - 1300)
  const foot = (x: number, label: string, v: string) => { g.fillStyle = '#4b5f55'; g.fillRect(x - 230, 1570, 460, 4); g.font = `500 44px ${sans}`; g.fillText(label, x, 1636); if (v) { g.font = `700 52px ${sans}`; g.fillStyle = '#14352a'; g.fillText(v, x, 1548) } }
  foot(W / 2 + (o.rtl ? 420 : -420), o.date, ''); foot(W / 2 + (o.rtl ? -420 : 420), o.sign, '')
  return c
}

export function Certificate() {
  const { t, n, dir } = useT()
  const p = useProfile()!
  const list = awards(p)
  const [id, setId] = useState(list[0]?.id)
  const [name, setName] = useState('')
  const [from, setFrom] = useState('')
  const canvas = useRef<HTMLCanvasElement>(null)
  const [src, setSrc] = useState('')
  const a = list.find((x) => x.id === id) ?? list[0]
  useEffect(() => {
    if (!a || !canvas.current) return
    let live = true
    const h = setTimeout(() => void draw(canvas.current!, { rtl: dir === 'rtl', head: t(T.head), given: t(T.given), name: name.trim(), text: n(t(a.text)), proud: t(T.proud), from: from.trim(), sign: t(T.sign), date: `${t(T.date)}: ${n(dayKey().split('-').join('/'))}` }).then((c) => { if (live) setSrc(c.toDataURL('image/png')) }), 200)
    return () => { live = false; clearTimeout(h) }
  }, [a?.id, name, from, dir, p.id]) // eslint-disable-line
  if (!a) return <><PageTitle title={t(T.title)} /><p className="text-lg leading-loose">{t(T.none)}</p></>
  const share = () => canvas.current!.toBlob((b) => { if (b) { play('good'); void shareFile(new File([b], `KurdKids ${dayKey()}.png`, { type: 'image/png' })) } }, 'image/png')
  const input = (label: Tri, v: string, set: (s: string) => void, key: string) => <label className="grid gap-1.5 font-kufi text-sm font-bold">{t(label)}<input data-cert={key} value={v} maxLength={60} autoComplete="off" onChange={(e) => set(e.target.value)} className="h-13 w-full min-w-0 rounded-2xl bg-white px-4 text-lg ring-2 ring-line ring-inset" /></label>
  return (
    <div className="certificate">
      <PageTitle title={t(T.title)}><img src={pic('medal')} alt="" className="ms-auto h-20" /></PageTitle>
      {list.length > 1 && <div role="radiogroup" aria-label={t(T.pick)} className="mb-4 flex flex-wrap gap-2">{list.map((x) => <button key={x.id} role="radio" aria-checked={x.id === a.id} onClick={() => { play('tap'); setId(x.id) }} className={`min-h-12 rounded-xl px-4 font-kufi text-sm font-bold ${x.id === a.id ? 'bg-ink text-white' : 'bg-white ring-2 ring-line ring-inset'}`}>{t(x.name)}</button>)}</div>}
      <div className="grid gap-3 sm:grid-cols-2">{input(T.child, name, setName, 'name')}{input(T.from, from, setFrom, 'from')}</div>
      <p className="mt-1.5 text-sm text-soft">{t(T.note)}</p>
      <canvas ref={canvas} hidden />
      <div className="sheet mt-4 aspect-[2480/1754] overflow-hidden rounded-xl bg-white shadow-xl">{src && <img src={src} data-sheet alt={`${t(T.head)}: ${name}، ${n(t(a.text))}`} className="size-full" />}</div>
      <div className="mt-5 flex flex-wrap justify-center gap-3"><button className="btn" onClick={() => print()}><Printer />{t(T.print)}</button><button className="btn btn-plain" onClick={share}><Share2 />{t(T.share)}</button></div>
    </div>
  )
}
