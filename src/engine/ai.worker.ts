import * as dama from './dama'

export interface Job { id: number; board: dama.Board; side: dama.Side; level: 0 | 1 | 2 }

self.onmessage = ({ data }: MessageEvent<Job>) => {
  self.postMessage({ id: data.id, move: dama.bestMove(data.board, data.side, data.level) })
}
