import data from './quran.json'

/**
 * Surahs 114 to 93 in the order children learn them. The text is the Uthmani (Hafs) text of quranenc.com, compared
 * letter by letter with a second Uthmani text; tests/faith.test.ts guards it with a checksum. Never edit it by hand.
 */
export interface Surah { n: number; name: string; v: string[] }
export const SURAHS: Surah[] = (data as [number, string, string[]][]).map(([n, name, v]) => ({ n, name, v }))
export const BASMALA = 'بِسۡمِ ٱللَّهِ ٱلرَّحۡمَٰنِ ٱلرَّحِيمِ'

const pad = (n: number) => String(n).padStart(3, '0')
/** Mahmoud Khalil al-Husary, teaching recitation, streamed ayah by ayah. Ayah 0 is the basmala. */
export const recitation = (surah: number, ayah: number) =>
  `https://everyayah.com/data/Husary_Muallim_128kbps/${ayah ? pad(surah) + pad(ayah) : '001001'}.mp3`

export const ayahMark = (n: number) => `\u06DD${String(n).replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[+d])}`

/**
 * Splits a surah into exercises of about three to six tiles. Very short ayahs are joined with the next one, and long
 * ayahs are cut into groups of words. Joining all tiles again always gives the whole surah in order.
 */
export function exercises(s: Surah, marks = true): string[][] {
  const out: string[][] = []
  let hold: string[] = []
  s.v.forEach((text, i) => {
    const words = text.split(' ')
    const size = Math.ceil(words.length / 6)
    const tiles: string[] = []
    for (let k = 0; k < words.length; k += size) tiles.push(words.slice(k, k + size).join(' '))
    if (marks) tiles[tiles.length - 1] += ' ' + ayahMark(i + 1)
    hold.push(...tiles)
    if (hold.length >= 3) { out.push(hold); hold = [] }
  })
  if (hold.length) { if (out.length) out[out.length - 1].push(...hold); else out.push(hold) }
  return out
}
