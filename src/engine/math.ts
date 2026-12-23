import { type Age, between, choose, numberOptions, shuffle } from '../lib/util'

export type Op = 'add' | 'sub' | 'mul' | 'div'
export const SIGN: Record<Op, string> = { add: '+', sub: '−', mul: '×', div: '÷' }
export interface Sum { a: number; b: number; op: Op; answer: number }

const RANGES: Record<Op, [number, number, number, number][]> = {
  // a from–to, b from–to for each age group. For div, b is the divisor and a the answer.
  add: [[1, 5, 1, 4], [5, 30, 3, 20], [25, 300, 15, 200]],
  sub: [[2, 7, 1, 5], [10, 40, 2, 20], [50, 400, 15, 200]],
  mul: [[1, 3, 1, 3], [2, 5, 2, 10], [3, 12, 3, 12]],
  div: [[1, 3, 1, 2], [2, 10, 2, 5], [3, 12, 3, 12]],
}
export function makeSum(op: Op, age: Age): Sum {
  const [a1, a2, b1, b2] = RANGES[op][age]
  const a = between(a1, a2)
  const b = between(b1, b2)
  if (op === 'add') return { a, b, op, answer: a + b }
  if (op === 'sub') { const [x, y] = [Math.max(a, b), Math.min(a, b)]; return { a: x, b: y, op, answer: x - y } }
  if (op === 'mul') return { a, b, op, answer: a * b }
  return { a: a * b, b, op, answer: a }
}
export const sumOptions = (s: Sum, age: Age) => numberOptions(s.answer, age ? 4 : 3, age === 2 ? 12 : age ? 5 : 3)

/** A row of numbers with one missing, and the rule behind it. */
export function makeSequence(age: Age): { row: number[]; hole: number } {
  const len = 5
  const kind = choose(age < 2 ? ['up', 'up', 'down'] : ['up', 'down', 'double', 'grow', 'fib'])
  const step = age < 2 ? choose([1, 2, 5, 10]) : between(3, 12)
  let row: number[]
  if (kind === 'up') { const s = between(1, 12); row = Array.from({ length: len }, (_, i) => s + i * step) }
  else if (kind === 'down') { const s = step * len + between(0, 9); row = Array.from({ length: len }, (_, i) => s - i * step) }
  else if (kind === 'double') { const s = between(1, 6); row = Array.from({ length: len }, (_, i) => s * 2 ** i) }
  else if (kind === 'grow') { const s = between(1, 9); row = Array.from({ length: len }, (_, i) => s + (i * (i + 1)) / 2) }
  else { row = [between(1, 5), between(2, 7)]; while (row.length < len) row.push(row[row.length - 1] + row[row.length - 2]) }
  return { row, hole: age === 0 ? len - 1 : between(2, len - 1) }
}

/** Repeating unit as letters, e.g. AAB. The next symbol is always decided by the unit. */
export function makePattern(age: Age): { shown: number[]; next: number } {
  const unit = choose(age === 0 ? [[0, 1], [0, 1]] : age === 1 ? [[0, 1, 2], [0, 0, 1], [0, 1, 1]] : [[0, 1, 1, 2], [0, 1, 2, 1], [0, 0, 1, 2], [0, 1, 0, 2]])
  // Two whole repeats are always visible, so the rule can be seen.
  const len = unit.length * 2 + between(0, unit.length - 1)
  return { shown: Array.from({ length: len }, (_, i) => unit[i % unit.length]), next: unit[len % unit.length] }
}

export const withAnswer = <T,>(answer: T, others: T[]) => {
  const options = shuffle([answer, ...others])
  return { options, answer: options.indexOf(answer) }
}
