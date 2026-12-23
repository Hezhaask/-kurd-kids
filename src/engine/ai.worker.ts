import * as chess from './chess'
import * as dama from './dama'

export type Job =
  | { id: number; game: 'dama'; board: dama.Board; side: dama.Side; level: 0 | 1 | 2 }
  | { id: number; game: 'chess'; pos: chess.Pos; level: 0 | 1 | 2 }

self.onmessage = ({ data }: MessageEvent<Job>) => {
  const move = data.game === 'dama' ? dama.bestMove(data.board, data.side, data.level) : chess.bestMove(data.pos, data.level)
  self.postMessage({ id: data.id, move })
}
