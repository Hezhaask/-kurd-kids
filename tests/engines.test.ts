import { describe, expect, it } from 'vitest'
import * as dama from '../src/engine/dama'
import { makeSudoku, solve, conflicts } from '../src/engine/sudoku'
import type { Age } from '../src/lib/util'

const board = (pieces: Record<number, number>) => Array.from({ length: 64 }, (_, i) => pieces[i] ?? 0)
const sq = (r: number, c: number) => r * 8 + c

describe('dama', () => {
  it('starts with 16 men a side and empty back rows', () => {
    const b = dama.startBoard()
    expect(dama.count(b, 1)).toBe(16)
    expect(dama.count(b, -1)).toBe(16)
    expect(b.slice(0, 8).every((x) => !x) && b.slice(56).every((x) => !x)).toBe(true)
    expect(dama.legalMoves(b, 1)).toHaveLength(8)
  })
  it('moves men forward and sideways only', () => {
    const to = dama.legalMoves(board({ [sq(4, 4)]: 1, 0: -1 }), 1).map((m) => m.path[1]).sort((a, b) => a - b)
    expect(to).toEqual([sq(3, 4), sq(4, 3), sq(4, 5)])
    const down = dama.legalMoves(board({ [sq(4, 4)]: -1, 63: 1 }), -1).map((m) => m.path[1])
    expect(down).toContain(sq(5, 4))
    expect(down).not.toContain(sq(3, 4))
  })
  it('forces a capture, and the longest one', () => {
    const b = board({ [sq(6, 0)]: 1, [sq(5, 0)]: -1, [sq(3, 0)]: -1, [sq(6, 7)]: 1, [sq(5, 7)]: -1 })
    const m = dama.legalMoves(b, 1)
    expect(m).toHaveLength(1)
    expect(m[0].caps).toEqual([sq(5, 0), sq(3, 0)])
    expect(dama.count(dama.apply(b, m[0]), -1)).toBe(1)
  })
  it('never lets a man capture backwards', () => {
    expect(dama.legalMoves(board({ [sq(3, 3)]: 1, [sq(4, 3)]: -1 }), 1).every((m) => !m.caps.length)).toBe(true)
  })
  it('lets a king capture from a distance and land anywhere beyond', () => {
    const m = dama.legalMoves(board({ [sq(7, 0)]: 2, [sq(4, 0)]: -1 }), 1)
    expect(m.map((x) => x.path[1]).sort((a, b) => a - b)).toEqual([sq(0, 0), sq(1, 0), sq(2, 0), sq(3, 0)])
  })
  it('forbids a 180° turn inside a king capture', () => {
    const m = dama.legalMoves(board({ [sq(4, 3)]: 2, [sq(4, 5)]: -1, [sq(4, 1)]: -1 }), 1)
    expect(m.every((x) => x.caps.length === 1)).toBe(true)
  })
  it('crowns a man that ends on the last row', () => {
    expect(dama.apply(board({ [sq(1, 2)]: 1 }), { path: [sq(1, 2), sq(0, 2)], caps: [] })[sq(0, 2)]).toBe(2)
  })
  it('ends when a side cannot move, and draws one against one', () => {
    expect(dama.outcome(board({ [sq(3, 3)]: 1 }), -1)).toBe(1)
    expect(dama.outcome(board({ [sq(7, 7)]: 2, [sq(0, 0)]: -2 }), 1)).toBe('draw')
  })
  it('AI plays legal moves to the end and hard beats easy', () => {
    let score = 0
    for (let g = 0; g < 4; g++) {
      const hard = (g % 2 ? 1 : -1) as dama.Side
      let b = dama.startBoard(), side: dama.Side = 1, res: dama.Outcome = null
      for (let i = 0; i < 160 && !(res = dama.outcome(b, side)); i++) {
        const m = dama.bestMove(b, side, side === hard ? 2 : 0, 25)!
        expect(dama.legalMoves(b, side)).toContainEqual(m)
        b = dama.apply(b, m)
        side = -side as dama.Side
      }
      score += res === hard ? 1 : res === -hard ? -1 : 0
    }
    expect(score).toBeGreaterThan(1)
  }, 60000)
})

describe('sudoku', () => {
  it('makes puzzles with one valid solution', () => {
    for (const age of [0, 1, 2] as Age[]) for (let k = 0; k < 5; k++) {
      const s = makeSudoku(age)
      expect(s.solution.every((v, i) => v > 0 && !conflicts(s.solution, i, v, s))).toBe(true)
      expect(s.given.filter((v) => !v).length).toBeGreaterThanOrEqual([4, 12, 30][age])
      expect(solve([...s.given], s, 2)).toBe(1)
    }
  })
})
