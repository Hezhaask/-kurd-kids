import { type Age, range, shuffle } from '../lib/util'

export interface Sudoku { size: number; bw: number; bh: number; given: number[]; solution: number[] }
const SHAPES = [
  { size: 4, bw: 2, bh: 2, blanks: 5 },
  { size: 6, bw: 3, bh: 2, blanks: 16 },
  { size: 9, bw: 3, bh: 3, blanks: 38 },
]

export const boxOf = (i: number, size: number, bw: number, bh: number) =>
  Math.floor(Math.floor(i / size) / bh) * (size / bw) + Math.floor((i % size) / bw)

export function conflicts(cells: number[], i: number, v: number, s: Pick<Sudoku, 'size' | 'bw' | 'bh'>): boolean {
  const { size, bw, bh } = s
  return cells.some((x, j) => j !== i && x === v &&
    (Math.floor(j / size) === Math.floor(i / size) || j % size === i % size || boxOf(j, size, bw, bh) === boxOf(i, size, bw, bh)))
}

/** Counts solutions, stopping at limit. Fills cells in place with the last one tried only when limit is 1. */
export function solve(cells: number[], s: Pick<Sudoku, 'size' | 'bw' | 'bh'>, limit: number): number {
  let best = -1
  let opts: number[] = []
  for (let i = 0; i < cells.length; i++) {
    if (cells[i]) continue
    const o = range(s.size).map((v) => v + 1).filter((v) => !conflicts(cells, i, v, s))
    if (best < 0 || o.length < opts.length) [best, opts] = [i, o]
    if (o.length < 2) break
  }
  if (best < 0) return 1
  let n = 0
  for (const v of shuffle(opts)) {
    cells[best] = v
    n += solve(cells, s, limit - n)
    if (n >= limit) { if (limit > 1) cells[best] = 0; return n }
  }
  cells[best] = 0
  return n
}

export function makeSudoku(age: Age): Sudoku {
  const { blanks, ...s } = SHAPES[age]
  const solution = Array<number>(s.size ** 2).fill(0)
  solve(solution, s, 1)
  const given = [...solution]
  let left = blanks
  for (const i of shuffle(range(given.length))) {
    if (!left) break
    const v = given[i]
    given[i] = 0
    // Every puzzle has exactly one answer.
    if (solve([...given], s, 2) === 1) left--
    else given[i] = v
  }
  return { ...s, given, solution }
}
