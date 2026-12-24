import { pic } from './pic'

/** Eight-pointed kilim star. */
export const starPath = (cx: number, cy: number, r: number) =>
  `M${Array.from({ length: 16 }, (_, i) => {
    const a = (i * Math.PI) / 8
    const k = i % 2 ? r * 0.72 : r
    return `${(cx + k * Math.sin(a)).toFixed(1)} ${(cy - k * Math.cos(a)).toFixed(1)}`
  }).join('L')}Z`

export const Scene = ({ theme = 'spring', className = '' }: { theme?: string; className?: string }) => (
  <img src={pic(`scene-${theme}`) ?? pic('scene-spring')} alt="" draggable={false} className={`object-cover ${className}`} />
)

/** Stepped-diamond band used as the one decorative border in the app. */
export const Band = ({ className = '', a = '#c1272d', b = '#facc15', c = '#16a34a' }) => (
  <svg className={className} width="100%" height="14" aria-hidden="true">
    <defs><pattern id={`band${a.slice(1)}`} width="42" height="14" patternUnits="userSpaceOnUse"><rect width="42" height="14" fill={a} /><path d="M21 1l3 3h3v6h-3l-3 3-3-3h-3V4h3Z" fill={b} /><path d="M0 1l4 6-4 6ZM42 1l-4 6 4 6Z" fill={c} /></pattern></defs>
    <rect width="100%" height="14" fill={`url(#band${a.slice(1)})`} />
  </svg>
)
