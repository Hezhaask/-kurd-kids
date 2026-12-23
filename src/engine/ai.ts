import * as chess from './chess'
import * as dama from './dama'
import type { Job } from './ai.worker'

let worker: Worker | null | undefined
let seq = 0
const waiting = new Map<number, (m: unknown) => void>()

function getWorker() {
  if (worker !== undefined) return worker
  try {
    worker = new Worker(new URL('./ai.worker.ts', import.meta.url), { type: 'module' })
    worker.onmessage = ({ data }) => { waiting.get(data.id)?.(data.move); waiting.delete(data.id) }
    worker.onerror = () => { worker = null; waiting.forEach((f) => f(undefined)); waiting.clear() }
  } catch {
    worker = null
  }
  return worker
}
/** Thinks off the main thread, so the board never freezes. Falls back to thinking here. */
async function ask<M>(job: Job, here: () => M): Promise<M> {
  const w = getWorker()
  if (!w) return here()
  const m = await new Promise<unknown>((r) => { waiting.set(job.id, r); w.postMessage(job) })
  return m === undefined ? here() : (m as M)
}
export const damaMove = (board: dama.Board, side: dama.Side, level: 0 | 1 | 2) =>
  ask({ id: ++seq, game: 'dama', board, side, level }, () => dama.bestMove(board, side, level, 300))
export const chessMove = (pos: chess.Pos, level: 0 | 1 | 2) =>
  ask({ id: ++seq, game: 'chess', pos, level }, () => chess.bestMove(pos, level, 300))
