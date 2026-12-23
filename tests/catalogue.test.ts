import { describe, expect, it } from 'vitest'
import { CATEGORIES, GAMES } from '../src/data/games'
import { ALPHABET, MEANINGS, RIDDLES, WORDS } from '../src/data/words'
import { QUIZ } from '../src/data/quiz'
import { hasArt } from '../src/art/gameArt'
import { REGISTRY } from '../src/games/registry'
import { makePattern, makeSequence, makeSum, sumOptions, type Op } from '../src/engine/math'
import { letters, type Age } from '../src/lib/util'
import { dailyGames } from '../src/lib/rewards'

const AGES: Age[] = [0, 1, 2]

describe('catalogue', () => {
  it('has a component and a drawing for every game, and nothing extra', () => {
    expect(Object.keys(REGISTRY).sort()).toEqual(GAMES.map((g) => g.id).sort())
    for (const g of GAMES) expect(hasArt(g.id), g.id).toBe(true)
    for (const c of CATEGORIES) expect(GAMES.some((g) => g.cat === c.id)).toBe(true)
  })
  it('states the origin of every game in the Kurdish section', () => {
    for (const g of GAMES.filter((x) => x.cat === 'kurdish')) expect(g.origin, g.id).toBeTruthy()
  })
  it('translates everything into three languages', () => {
    for (const g of GAMES) for (const x of [g.title, ...g.how]) expect(x.filter(Boolean)).toHaveLength(3)
    for (const q of Object.values(QUIZ).flat()) for (const x of [q.q, ...q.o]) expect(x.filter(Boolean)).toHaveLength(3)
  })
  it('gives daily games that suit the age', () => {
    for (const age of AGES) for (let d = 1; d < 29; d++) {
      const ids = dailyGames(`2027-02-${d}`, age)
      expect(new Set(ids).size).toBe(3)
      for (const id of ids) expect(GAMES.find((g) => g.id === id)!.from).toBeLessThanOrEqual(age)
    }
  })
})

describe('content', () => {
  it('has unique words, pictures and answers', () => {
    expect(new Set(WORDS.map((w) => w.w)).size).toBe(WORDS.length)
    expect(new Set(WORDS.map((w) => w.e)).size).toBe(WORDS.length)
    for (const q of Object.values(QUIZ).flat()) expect(new Set(q.o.map((o) => o[0])).size, q.q[2]).toBe(q.o.length)
    for (const r of RIDDLES) expect(WORDS.some((w) => w.w === r.a), r.a).toBe(true)
    expect(new Set(MEANINGS.map((m) => m.w)).size).toBe(MEANINGS.length)
  })
  it('spells every word with letters that are on the keyboard', () => {
    const keys = new Set(ALPHABET.map((a) => a.l))
    for (const w of WORDS) for (const l of letters(w.w)) expect(keys.has(l), `${w.w}: ${l}`).toBe(true)
    for (const a of ALPHABET) expect(letters(a.w), a.w).toContain(a.l)
  })
})

describe('math', () => {
  it('always offers the right answer once', () => {
    for (const age of AGES) for (const op of ['add', 'sub', 'mul', 'div'] as Op[]) for (let i = 0; i < 200; i++) {
      const s = makeSum(op, age)
      const real = { add: s.a + s.b, sub: s.a - s.b, mul: s.a * s.b, div: s.a / s.b }[op]
      expect(s.answer).toBe(real)
      expect(s.answer).toBeGreaterThanOrEqual(0)
      const o = sumOptions(s, age)
      expect(o.filter((x) => x === s.answer)).toHaveLength(1)
      expect(new Set(o).size).toBe(o.length)
    }
  })
  it('makes sequences and patterns with whole numbers and a visible rule', () => {
    for (const age of AGES) for (let i = 0; i < 200; i++) {
      const s = makeSequence(age)
      expect(s.row.every((v) => Number.isInteger(v) && v >= 0)).toBe(true)
      const p = makePattern(age)
      expect(p.shown).toContain(p.next)
    }
  })
})
