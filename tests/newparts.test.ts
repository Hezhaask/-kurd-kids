import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { AFTER, DAILY, LESSONS, dailyText } from '../src/data/adhkar'
import { STORIES } from '../src/data/stories'
import { GRAMMAR } from '../src/data/grammar'
import { PROBLEMS } from '../src/games/Older'
import { exercises } from '../src/data/quran'
import { readBackup } from '../src/lib/backup'

describe('texts of the prayer and of the day', () => {
  it('are exactly the checked ones', () => expect(createHash('sha256').update(readFileSync('src/data/texts.json')).digest('hex')).toBe('71ed6567c70ad09336a055915ac92f8f6781e6a2a6222d5557c20025a2307217'))
  it('have a meaning for every line, in three languages', () => {
    for (const l of LESSONS) { expect(l.means, l.id).toHaveLength(l.lines.length); for (const m of [...l.means, l.title, l.when, l.ref]) expect(m.filter(Boolean)).toHaveLength(3) }
    for (const x of [...DAILY.map((d) => d.mean), ...AFTER.map((d) => d.mean)]) expect(x?.filter(Boolean)).toHaveLength(3)
  })
  it('come back whole from the exercises', () => { for (const l of LESSONS) expect(exercises({ n: 0, name: '', v: l.lines }, false).flat().join(' ')).toBe(l.lines.join(' ')) })
  it('change every day', () => expect(dailyText(new Date(2026, 11, 26))).not.toBe(dailyText(new Date(2026, 11, 27))))
})
describe('games for 9 to 11', () => {
  it('stories and grammar have three different answers', () => { for (const q of [...STORIES.flatMap((s) => s.q), ...GRAMMAR]) expect(new Set(q.o).size, q.q).toBe(3) })
  it('word problems: the shown sum gives the answer', () => {
    for (let i = 0; i < 400; i++) for (const f of PROBLEMS) {
      const x = f(); const v = Function(`return ${x.calc.replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-')}`)()
      expect(v, x.text[2]).toBe(x.answer); expect(Number.isInteger(x.answer) && x.answer > 0, x.text[2]).toBe(true)
    }
  })
})
describe('backup', () => {
  const p = { id: 'abc1', nick: 2, avatar: 'bear', theme: 'spring', age: 1, coins: 120, xp: 300, best: { dama: 3 }, plays: { dama: 4 }, days: { '2026-12-25': { sec: 60, plays: 1, paid: { dama: 1 }, cats: { kurdish: 60 }, daily: ['dama'] } }, owned: ['spring', 'kew', 'goat', 'rabbit', 'fox', 'bear'], recent: ['dama'], badges: { first: '2026-12-25' }, dailyDone: 1, surahs: { 114: 3, 99: 2 }, adhkar: { fatiha: 3 }, prayers: { '2026-12-25': 31 } }
  const file = (x: object) => JSON.stringify({ app: 'kurdkids', v: 1, saved: '2026-12-26', limit: 30, active: 'abc1', ...x })
  it('brings a child back unchanged', () => expect(readBackup(file({ profiles: [p] }))?.profiles[0]).toEqual({ ...p, owned: expect.arrayContaining(p.owned) }))
  it('refuses other files', () => { for (const t of ['', 'hello', '{}', '[]', '{"app":"kurdkids","v":1,"profiles":[]}', file({ profiles: [{ id: '<b>' }] })]) expect(readBackup(t)).toBeNull() })
  it('repairs damaged or invented values', () => {
    const b = readBackup(file({ profiles: [{ id: 'x', coins: -5, xp: 'many', best: { dama: 99, '<img>': 3 }, avatar: 'eagle', age: 9, surahs: { 114: 7, 50: 3 }, days: 'no', badges: { fake: '1' } }] }))!.profiles[0]
    expect(b).toMatchObject({ coins: 0, xp: 0, best: { dama: 3 }, avatar: 'kew', age: 2, surahs: { 114: 3 }, days: {}, badges: {} })
  })
})
