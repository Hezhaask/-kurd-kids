import { pic } from './pic'

/** One picture per game: img/game-<id>.webp, transparent, shown on the color of its section. */
export const GameArt = ({ id, className = '' }: { id: string; className?: string }) => (
  <img src={pic(`game-${id}`)} alt="" draggable={false} decoding="async" className={`aspect-[4/3] object-contain ${className}`} />
)
export const hasArt = (id: string) => !!pic(`game-${id}`)
