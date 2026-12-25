import { useRef, useState } from 'react'
import { Download, Upload } from 'lucide-react'
import { useT, type Tri } from '../lib/i18n'
import { useStore } from '../lib/store'
import { dayKey } from '../lib/util'
import { NICKS } from '../lib/rewards'
import { play } from '../lib/sound'
import { makeBackup, readBackup, restore, shareFile, type Backup } from '../lib/backup'

const T = {
  save: ['پاشەکەوتکردن لە فایل', 'احفظ في ملف', 'Save to a file'],
  load: ['هێنانەوە لە فایل', 'استعد من ملف', 'Bring back from a file'],
  text: ['ئەستێرە، سکە و سورەتەکان لەم ئامێرەدان. فایلێک هەڵبگرە تا نەفەوتێن، یان بینێرە بۆ ئامێرێکی تر و لەوێ بیهێنەوە.', 'النجوم والقطع والسور محفوظة على هذا الجهاز. احفظ ملفًا كي لا تضيع، أو أرسله إلى جهاز آخر واستعده هناك.', 'Stars, coins and surahs are on this device only. Keep a file so they are never lost, or send it to another device and bring them back there.'],
  bad: ['ئەم فایلە هی KurdKids نییە یان تێکچووە.', 'هذا الملف ليس من KurdKids أو أنه تالف.', 'This file is not from KurdKids, or it is damaged.'],
  ask: ['ئەوەی ئێستا لەم ئامێرەدایە لادەبرێت و ئەمانە لە جێی دادەنرێن:', 'سيُستبدل ما على هذا الجهاز الآن بهؤلاء:', 'What is on this device now will be replaced by:'],
  yes: ['بەڵێ، بیانهێنەوە', 'نعم، استعدهم', 'Yes, bring them back'], no: ['نەخێر', 'لا', 'No'],
  done: ['هەموویان گەڕانەوە.', 'تمت الاستعادة.', 'Everything is back.'],
} satisfies Record<string, Tri>

/** compact: only the way back, for a new device that has no players yet. */
export function BackupBox({ compact }: { compact?: boolean }) {
  const { t, n } = useT()
  const input = useRef<HTMLInputElement>(null)
  const has = useStore((s) => s.profiles.length > 0)
  const [found, setFound] = useState<Backup | null>(null)
  const [msg, setMsg] = useState<Tri | null>(null)
  const read = async (f?: File) => {
    if (!f) return
    const b = f.size < 5e6 ? readBackup(await f.text()) : null
    if (input.current) input.current.value = ''
    setFound(b && has ? b : null); setMsg(b ? null : T.bad)
    if (b && !has) { restore(b); play('win') }
  }
  // A .txt file, because phones do not share .json files.
  const save = () => void shareFile(new File([makeBackup()], `KurdKids ${dayKey()}.txt`, { type: 'text/plain' }))
  return (
    <div>
      {!compact && <p className="-mt-2 mb-4 text-sm text-soft">{t(T.text)}</p>}
      <div className="flex flex-wrap justify-center gap-2.5">
        {!compact && <button className="btn btn-sm" data-backup onClick={save}><Download size={20} />{t(T.save)}</button>}
        <button className={compact ? 'inline-flex min-h-11 items-center gap-2 font-semibold underline underline-offset-4' : 'btn btn-plain btn-sm'} onClick={() => input.current?.click()}><Upload size={20} />{t(T.load)}</button>
        <input ref={input} data-restore type="file" accept=".txt,.json,text/plain,application/json" hidden onChange={(e) => void read(e.target.files?.[0])} />
      </div>
      {msg && <p role="status" className="mt-3 rounded-2xl bg-amber-100 p-3 text-center font-bold">{t(msg)}</p>}
      {found && <div role="alertdialog" className="mt-4 rounded-2xl bg-amber-100 p-4 text-center"><p className="font-bold">{t(T.ask)}</p><p className="my-2">{found.profiles.map((p) => `${t(NICKS[p.nick])} (${n(Object.values(p.best).reduce((a, b) => a + b, 0))} ★)`).join('، ')}{found.saved && <span className="block text-sm text-soft">{n(found.saved)}</span>}</p>
        <div className="flex justify-center gap-3"><button className="btn btn-plain btn-sm" onClick={() => setFound(null)}>{t(T.no)}</button><button className="btn btn-sm" data-restore-yes onClick={() => { restore(found); setFound(null); setMsg(T.done); play('win') }}>{t(T.yes)}</button></div></div>}
    </div>
  )
}
