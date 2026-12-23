/** Full chess rules. Pieces: 1 pawn, 2 knight, 3 bishop, 4 rook, 5 queen, 6 king; negative = black. Square 0 is a8. */
export type Side = 1 | -1
export interface Pos {
  b: readonly number[]
  turn: Side
  /** KQkq as bits 1, 2, 4, 8 */
  castle: number
  /** Square behind a pawn that just moved two, or -1 */
  ep: number
  /** Half-moves since a capture or pawn move */
  half: number
}
export interface Move { from: number; to: number; promo?: number }

const BACK = [4, 2, 3, 5, 6, 3, 2, 4]
export const start = (): Pos => ({
  b: [...BACK.map((p) => -p), ...Array(8).fill(-1), ...Array(32).fill(0), ...Array(8).fill(1), ...BACK],
  turn: 1, castle: 15, ep: -1, half: 0,
})

export function fromFen(fen: string): Pos {
  const [rows, turn, castle, ep] = fen.split(' ')
  const b: number[] = []
  for (const c of rows.replace(/\//g, '')) {
    if (/\d/.test(c)) b.push(...Array(+c).fill(0))
    else b.push((' pnbrqk'.indexOf(c.toLowerCase())) * (c === c.toLowerCase() ? -1 : 1))
  }
  return {
    b, turn: turn === 'w' ? 1 : -1, half: 0,
    castle: [...'KQkq'].reduce((n, c, i) => n | (castle.includes(c) ? 1 << i : 0), 0),
    ep: ep === '-' ? -1 : (8 - +ep[1]) * 8 + ep.charCodeAt(0) - 97,
  }
}

const N = [[1, 2], [2, 1], [-1, 2], [-2, 1], [1, -2], [2, -1], [-1, -2], [-2, -1]]
const DIAG = [[1, 1], [1, -1], [-1, 1], [-1, -1]]
const LINE = [[1, 0], [-1, 0], [0, 1], [0, -1]]
const ALL = [...DIAG, ...LINE]
const at = (r: number, c: number) => (r < 0 || r > 7 || c < 0 || c > 7 ? -1 : r * 8 + c)

export function attacked(b: readonly number[], sq: number, by: Side): boolean {
  const r = sq >> 3, c = sq & 7
  for (const dc of [-1, 1]) {
    const s = at(r + by, c + dc)
    if (s >= 0 && b[s] === by) return true
  }
  for (const [dr, dc] of N) {
    const s = at(r + dr, c + dc)
    if (s >= 0 && b[s] === 2 * by) return true
  }
  for (const [i, [dr, dc]] of ALL.entries()) {
    let s = at(r + dr, c + dc)
    if (s >= 0 && b[s] === 6 * by) return true
    for (let k = 1; s >= 0; s = at(r + dr * ++k, c + dc * k)) {
      if (!b[s]) continue
      if (b[s] === 5 * by || b[s] === (i < 4 ? 3 : 4) * by) return true
      break
    }
  }
  return false
}
export const inCheck = (p: Pos, side: Side = p.turn) => attacked(p.b, p.b.indexOf(6 * side), -side as Side)

function pseudo(p: Pos): Move[] {
  const { b, turn } = p
  const out: Move[] = []
  for (let from = 0; from < 64; from++) {
    if (b[from] * turn <= 0) continue
    const kind = Math.abs(b[from])
    const r = from >> 3, c = from & 7
    if (kind === 1) {
      const add = (to: number) => {
        const last = to >> 3
        if (last === 0 || last === 7) for (const promo of [5, 4, 3, 2]) out.push({ from, to, promo })
        else out.push({ from, to })
      }
      const one = at(r - turn, c)
      if (one >= 0 && !b[one]) {
        add(one)
        const two = at(r - 2 * turn, c)
        if (r === (turn === 1 ? 6 : 1) && !b[two]) out.push({ from, to: two })
      }
      for (const dc of [-1, 1]) {
        const s = at(r - turn, c + dc)
        if (s >= 0 && (b[s] * turn < 0 || s === p.ep)) add(s)
      }
      continue
    }
    const dirs = kind === 2 ? N : kind === 3 ? DIAG : kind === 4 ? LINE : ALL
    for (const [dr, dc] of dirs) {
      for (let k = 1; k < 8; k++) {
        const s = at(r + dr * k, c + dc * k)
        if (s < 0 || b[s] * turn > 0) break
        out.push({ from, to: s })
        if (b[s] || kind === 2 || kind === 6) break
      }
    }
    if (kind === 6) {
      const enemy = -turn as Side
      const [ks, qs] = turn === 1 ? [1, 2] : [4, 8]
      const safe = (...s: number[]) => s.every((x) => !attacked(b, x, enemy))
      if (p.castle & ks && !b[from + 1] && !b[from + 2] && safe(from, from + 1, from + 2)) out.push({ from, to: from + 2 })
      if (p.castle & qs && !b[from - 1] && !b[from - 2] && !b[from - 3] && safe(from, from - 1, from - 2)) out.push({ from, to: from - 2 })
    }
  }
  return out
}

const CORNER: Record<number, number> = { 63: 1, 56: 2, 7: 4, 0: 8, 60: 3, 4: 12 }
export function apply(p: Pos, m: Move): Pos {
  const b = [...p.b]
  const piece = b[m.from]
  const kind = Math.abs(piece)
  const capture = b[m.to] !== 0
  b[m.to] = m.promo ? m.promo * p.turn : piece
  b[m.from] = 0
  if (kind === 1 && m.to === p.ep) b[m.to + 8 * p.turn] = 0
  if (kind === 6 && Math.abs(m.to - m.from) === 2) {
    const [rookFrom, rookTo] = m.to > m.from ? [m.from + 3, m.from + 1] : [m.from - 4, m.from - 1]
    b[rookTo] = b[rookFrom]
    b[rookFrom] = 0
  }
  return {
    b,
    turn: -p.turn as Side,
    castle: p.castle & ~(CORNER[m.from] ?? 0) & ~(CORNER[m.to] ?? 0),
    ep: kind === 1 && Math.abs(m.to - m.from) === 16 ? (m.from + m.to) / 2 : -1,
    half: kind === 1 || capture ? 0 : p.half + 1,
  }
}

export const legalMoves = (p: Pos) => pseudo(p).filter((m) => !inCheck(apply(p, m), p.turn))
export const keyOf = (p: Pos) => `${p.b.join()}|${p.turn}|${p.castle}|${p.ep}`

export type Outcome = Side | 'draw' | null
export function outcome(p: Pos, history: string[] = []): Outcome {
  if (!legalMoves(p).length) return inCheck(p) ? (-p.turn as Side) : 'draw'
  const rest = p.b.map(Math.abs).filter((x) => x && x !== 6)
  if (!rest.length || (rest.length === 1 && (rest[0] === 2 || rest[0] === 3))) return 'draw'
  const key = keyOf(p)
  if (p.half >= 100 || history.filter((k) => k === key).length >= 2) return 'draw'
  return null
}

const VALUE = [0, 100, 320, 330, 500, 900, 0]
function evaluate(p: Pos): number {
  let v = 0
  let heavy = 0
  for (const x of p.b) if (Math.abs(x) > 1 && Math.abs(x) < 6) heavy++
  for (let i = 0; i < 64; i++) {
    const x = p.b[i]
    if (!x) continue
    const side = x > 0 ? 1 : -1
    const kind = Math.abs(x)
    const r = x > 0 ? 7 - (i >> 3) : i >> 3 // rows advanced
    const c = i & 7
    const center = 6 - Math.abs(3.5 - c) - Math.abs(3.5 - r)
    let s = VALUE[kind]
    if (kind === 1) s += r * r * 1.5 + (c > 1 && c < 6 ? center * 3 : 0)
    else if (kind === 2) s += center * 8
    else if (kind === 3) s += center * 4
    else if (kind === 5) s += center * 1.5
    else if (kind === 6) s += heavy > 5 ? (r === 0 && (c > 5 || c < 3) ? 30 : -r * 15) : center * 6
    v += s * side
  }
  return v
}

const MATE = 100000
class Timeout extends Error {}
const gain = (p: Pos, m: Move) => VALUE[Math.abs(p.b[m.to])] * 10 - VALUE[Math.abs(p.b[m.from])] + (m.promo === 5 ? 8000 : 0)

function search(p: Pos, depth: number, alpha: number, beta: number, ply: number, end: number): number {
  if (Date.now() > end) throw new Timeout()
  const quiet = depth <= 0
  if (quiet) {
    const v = evaluate(p) * p.turn
    if (v >= beta || ply > 14) return v
    alpha = Math.max(alpha, v)
  }
  const moves = pseudo(p)
    .filter((m) => (m.promo ?? 5) === 5 && (!quiet || p.b[m.to] || m.promo))
    .sort((x, y) => gain(p, y) - gain(p, x))
  let any = false
  for (const m of moves) {
    const next = apply(p, m)
    if (inCheck(next, p.turn)) continue
    any = true
    const v = -search(next, depth - 1, -beta, -alpha, ply + 1, end)
    if (v > alpha) alpha = v
    if (alpha >= beta) return alpha
  }
  if (!any && !quiet) return inCheck(p) ? -MATE + ply : 0
  return alpha
}

/** level 0 easy, 1 medium, 2 hard */
export function bestMove(p: Pos, level: 0 | 1 | 2, ms = 900): Move | null {
  const moves = legalMoves(p).filter((m) => (m.promo ?? 5) === 5)
  if (!moves.length) return null
  if (level === 0 && Math.random() < 0.5) return moves[Math.floor(Math.random() * moves.length)]
  const max = [1, 2, 8][level]
  const noise = [120, 25, 6][level]
  const end = Date.now() + ms
  let order = moves.map((m) => ({ m, v: gain(p, m), j: Math.random() * noise })).sort((x, y) => y.v - x.v)
  try {
    for (let d = 1; d <= max; d++) {
      const next: typeof order = []
      let alpha = -MATE * 2
      for (const o of order) {
        const v = -search(apply(p, o.m), d - 1, -MATE * 2, -(alpha - noise), 1, end) + o.j
        next.push({ ...o, v })
        alpha = Math.max(alpha, v)
      }
      order = next.sort((x, y) => y.v - x.v)
      if (order[0].v > MATE - 100) break
    }
  } catch (e) {
    if (!(e instanceof Timeout)) throw e
  }
  return order[0].m
}
