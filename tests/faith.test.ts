import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { SURAHS, exercises, recitation } from '../src/data/quran'
import { SALAH, SEERAH, SEERAH_QUIZ, WUDU } from '../src/data/faith'
import { pic } from '../src/art/pic'

describe('quran', () => {
  it('keeps the checked text exactly as it was', () => {
    const sum = createHash('sha256').update(readFileSync('src/data/quran.json')).digest('hex')
    expect(sum).toBe('957f554caf3e6369965b44130977fa477bd90d03fb66511b6ecec10ffa3f86e3')
  })
  it('goes from an-Nas to ad-Duha without a gap', () => {
    expect(SURAHS.map((s) => s.n)).toEqual(Array.from({ length: 22 }, (_, i) => 114 - i))
    expect(SURAHS.reduce((a, s) => a + s.v.length, 0)).toBe(157)
  })
  it('builds exercises that give back the whole surah', () => {
    for (const s of SURAHS) {
      const e = exercises(s)
      const text = e.flat().join(' ').replace(/ \u06DD[٠-٩]+/g, '')
      expect(text).toBe(s.v.join(' '))
      for (const tiles of e) expect(tiles.length, s.name).toBeGreaterThanOrEqual(3)
    }
  })
  it('names the sound files by surah and ayah', () => {
    expect(recitation(112, 4)).toMatch(/\/112004\.mp3$/)
    expect(recitation(112, 0)).toMatch(/\/001001\.mp3$/)
  })
})
describe('wudu, prayer and seerah', () => {
  it('has a picture for every step and three languages everywhere', () => {
    for (const [set, steps] of [['wudu', WUDU], ['salah', SALAH]] as const) steps.forEach((s, i) => {
      expect(pic(`step-${set}-${i + 1}`), `${set} ${i + 1}`).toBeTruthy()
      for (const x of [s.title, s.line ?? s.title]) expect(x.filter(Boolean)).toHaveLength(3)
    })
    for (const s of SEERAH) for (const x of [s.title, s.text]) expect(x.filter(Boolean)).toHaveLength(3)
    for (const q of SEERAH_QUIZ) for (const x of [q.q, ...q.o]) expect(x.filter(Boolean)).toHaveLength(3)
  })
})
