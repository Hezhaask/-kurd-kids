/**
 * Straight dama (Turkish / Kurdish draughts) on all 64 squares.
 * Side 1 starts at the bottom and moves up; side -1 starts at the top and moves down.
 * 1 = man, 2 = king ("agha"), negative = the other side.
 */
export type Side = 1 | -1
export type Board = readonly number[]
export interface Move { path: number[]; caps: number[] }

const UP = 0, DOWN = 1, LEFT = 2, RIGHT = 3
const DIRS = [UP, DOWN, LEFT, RIGHT]
const OPP = [DOWN, UP, RIGHT, LEFT]

function step(sq: number, dir: number): number {
  switch (dir) {
    case UP: return sq >= 8 ? sq - 8 : -1
    case DOWN: return sq < 56 ? sq + 8 : -1
    case LEFT: return sq % 8 ? sq - 1 : -1
    default: return sq % 8 < 7 ? sq + 1 : -1
  }
}
const manDirs = (side: Side) => (side === 1 ? [UP, LEFT, RIGHT] : [DOWN, LEFT, RIGHT])

export const startBoard = (): number[] =>
  Array.from({ length: 64 }, (_, i) => {
    const r = i >> 3
    return r === 1 || r === 2 ? -1 : r === 5 || r === 6 ? 1 : 0
  })

/** All ways to keep jumping from sq. Each captured piece leaves the board at once. */
function jumps(b: number[], sq: number, king: boolean, side: Side, last: number, path: number[], caps: number[], out: Move[]) {
  let more = false
  for (const d of king ? DIRS : manDirs(side)) {
    if (last >= 0 && d === OPP[last]) continue // no 180° turn in the middle of a capture
    let at = step(sq, d)
    if (king) while (at >= 0 && b[at] === 0) at = step(at, d)
    if (at < 0 || b[at] * side >= 0) continue
    const taken = b[at]
    let land = step(at, d)
    while (land >= 0 && b[land] === 0) {
      more = true
      b[at] = 0
      jumps(b, land, king, side, d, [...path, land], [...caps, at], out)
      b[at] = taken
      if (!king) break
      land = step(land, d)
    }
  }
  if (!more && caps.length) out.push({ path, caps })
}

export function legalMoves(board: Board, side: Side): Move[] {
  const b = [...board]
  const caps: Move[] = []
  for (let s = 0; s < 64; s++) {
    if (b[s] * side <= 0) continue
    const p = b[s]
    b[s] = 0
    jumps(b, s, Math.abs(p) === 2, side, -1, [s], [], caps)
    b[s] = p
  }
  if (caps.length) {
    // Taking is compulsory, and so is taking the most.
    const most = Math.max(...caps.map((m) => m.caps.length))
    return caps.filter((m) => m.caps.length === most)
  }
  const out: Move[] = []
  for (let s = 0; s < 64; s++) {
    if (b[s] * side <= 0) continue
    const king = Math.abs(b[s]) === 2
    for (const d of king ? DIRS : manDirs(side)) {
      let to = step(s, d)
      while (to >= 0 && b[to] === 0) {
        out.push({ path: [s, to], caps: [] })
        if (!king) break
        to = step(to, d)
      }
    }
  }
  return out
}

export function apply(board: Board, m: Move): number[] {
  const b = [...board]
  const from = m.path[0]
  const to = m.path[m.path.length - 1]
  let p = b[from]
  b[from] = 0
  for (const c of m.caps) b[c] = 0
  // A man is crowned only when its whole move ends on the last row.
  if (p === 1 && to < 8) p = 2
  if (p === -1 && to >= 56) p = -2
  b[to] = p
  return b
}

export const count = (b: Board, side: Side) => b.reduce((n, p) => n + (p * side > 0 ? 1 : 0), 0)

export type Outcome = Side | 'draw' | null
/** history holds one key per earlier position; quiet counts moves with no capture and no man moved. */
export function outcome(b: Board, side: Side, history: string[] = [], quiet = 0): Outcome {
  const moves = legalMoves(b, side)
  if (!moves.length) return -side as Side
  if (count(b, 1) === 1 && count(b, -1) === 1 && !moves[0].caps.length) return 'draw'
  const key = keyOf(b, side)
  if (history.filter((k) => k === key).length >= 2 || quiet >= 32) return 'draw'
  return null
}
export const keyOf = (b: Board, side: Side) => b.join('') + side

function evaluate(b: Board): number {
  let v = 0
  for (let i = 0; i < 64; i++) {
    const p = b[i]
    if (!p) continue
    const r = i >> 3
    if (p === 1) v += 100 + (7 - r) * 4
    else if (p === -1) v -= 100 + r * 4
    else v += p > 0 ? 480 : -480
  }
  return v
}

const WIN = 100000
class Timeout extends Error {}

function search(b: Board, side: Side, depth: number, alpha: number, beta: number, ply: number, end: number): number {
  if (Date.now() > end) throw new Timeout()
  const moves = legalMoves(b, side)
  if (!moves.length) return -WIN + ply
  if ((depth <= 0 && !moves[0].caps.length) || ply > 24) return evaluate(b) * side
  for (const m of moves) {
    const v = -search(apply(b, m), -side as Side, depth - 1, -beta, -alpha, ply + 1, end)
    if (v > alpha) alpha = v
    if (alpha >= beta) break
  }
  return alpha
}

/** level 0 easy, 1 medium, 2 hard */
export function bestMove(b: Board, side: Side, level: 0 | 1 | 2, ms = 700): Move | null {
  const moves = legalMoves(b, side)
  if (moves.length < 2) return moves[0] ?? null
  if (level === 0 && Math.random() < 0.4) return moves[Math.floor(Math.random() * moves.length)]
  const max = [1, 3, 12][level]
  const noise = [60, 14, 3][level]
  const jitter = moves.map(() => Math.random() * noise)
  const end = Date.now() + ms
  let order = moves.map((m, i) => ({ m, v: jitter[i], j: jitter[i] }))
  try {
    for (let d = 1; d <= max; d++) {
      const next: typeof order = []
      let alpha = -WIN * 2
      for (const o of order) {
        // The window keeps room for the jitter, so near-equal moves stay comparable.
        const v = -search(apply(b, o.m), -side as Side, d - 1, -WIN * 2, -(alpha - noise), 1, end) + o.j
        next.push({ ...o, v })
        alpha = Math.max(alpha, v)
      }
      order = next.sort((x, y) => y.v - x.v)
      if (order[0].v > WIN - 100) break
    }
  } catch (e) {
    if (!(e instanceof Timeout)) throw e
  }
  return order[0].m
}
