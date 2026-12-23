import type { Age } from '../lib/util'
export interface GameProps {
  age: Age
  /** Call once, with 1 to 3 stars, when the game is over. */
  finish: (stars: number) => void
}
export const starsFor = (mistakes: number, good: number, ok: number) => (mistakes <= good ? 3 : mistakes <= ok ? 2 : 1)
