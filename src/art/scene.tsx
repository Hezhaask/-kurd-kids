const THEME: Record<string, { sky: [string, string]; sun: string; far: string; mid: string; near: string; ground: string; snow: string; bits: string[]; dark?: boolean }> = {
  spring: { sky: ['#7dd3fc', '#e0f7ff'], sun: '#facc15', far: '#93c5a8', mid: '#4fae74', near: '#23924f', ground: '#16a34a', snow: '#ffffff', bits: ['#f43f5e', '#facc15', '#fff'] },
  newroz: { sky: ['#f97316', '#fde68a'], sun: '#fff3b0', far: '#c9743c', mid: '#9a4a2c', near: '#6d3325', ground: '#3f7d3a', snow: '#ffe9c2', bits: ['#fb923c', '#facc15', '#ef4444'] },
  winter: { sky: ['#a5c8ec', '#f1f7fd'], sun: '#fff7c2', far: '#c2d4e6', mid: '#93b0cb', near: '#6a8fb0', ground: '#eef5fb', snow: '#ffffff', bits: ['#fff', '#dbeafe', '#fff'] },
  night: { sky: ['#1e2a5e', '#4c5fa8'], sun: '#fef3c7', far: '#3c4d8f', mid: '#2c3a75', near: '#1f2b5b', ground: '#1f6b4a', snow: '#c9d5f7', bits: ['#fef08a', '#fff', '#fde68a'], dark: true },
}
export const isDark = (theme: string) => !!THEME[theme]?.dark

/** A mountain built from stepped blocks, the way a weaver would draw it. */
function Peak({ x, y, w, steps, fill, cap }: { x: number; y: number; w: number; steps: number; fill: string; cap?: string }) {
  const sw = w / 2 / steps
  const sh = 12
  const line = (n: number) => {
    let d = `M${x - sw * n} ${y - (steps - n) * sh}`
    for (let i = n; i > 0; i--) d += `v${-sh}h${sw}`
    for (let i = 0; i < n; i++) d += `h${sw}v${sh}`
    return d + 'Z'
  }
  return <><path d={line(steps)} fill={fill} />{cap && <path d={line(3)} fill={cap} />}</>
}

/** Eight-pointed kilim star. */
export const starPath = (cx: number, cy: number, r: number) =>
  `M${Array.from({ length: 16 }, (_, i) => {
    const a = (i * Math.PI) / 8
    const k = i % 2 ? r * 0.72 : r
    return `${(cx + k * Math.sin(a)).toFixed(1)} ${(cy - k * Math.cos(a)).toFixed(1)}`
  }).join('L')}Z`

export function Scene({ theme = 'spring', className = '' }: { theme?: string; className?: string }) {
  const t = THEME[theme] ?? THEME.spring
  const id = `sky-${theme}`
  return (
    <svg viewBox="0 0 800 340" preserveAspectRatio="xMidYMax slice" className={className} aria-hidden="true">
      <defs><linearGradient id={id} x1="0" x2="0" y1="0" y2="1"><stop stopColor={t.sky[0]} /><stop offset="1" stopColor={t.sky[1]} /></linearGradient></defs>
      <rect width="800" height="340" fill={`url(#${id})`} />
      {t.dark && [[90, 40], [180, 90], [300, 30], [420, 70], [520, 26], [700, 60], [760, 120], [250, 130]].map(([x, y]) => <path key={x} d={starPath(x, y, 6)} fill="#fef9c3" />)}
      <path d={starPath(400, 96, 46)} fill={t.sun} opacity=".35" /><path d={starPath(400, 96, 34)} fill={t.sun} />
      {!t.dark && <g fill="#fff" opacity=".9" style={{ animation: 'drift 30s linear infinite alternate' }}><path d="M250 74h16V62h20V50h34v12h20v12h16v12H250Z" /><path d="M560 54h14V44h18V34h26v10h18v10h14v10h-90Z" /></g>}
      <Peak x={210} y={306} w={420} steps={15} fill={t.far} cap={t.snow} /><Peak x={590} y={306} w={460} steps={16} fill={t.far} cap={t.snow} />
      <Peak x={60} y={308} w={330} steps={11} fill={t.mid} cap={t.snow} /><Peak x={740} y={308} w={330} steps={12} fill={t.mid} cap={t.snow} /><Peak x={400} y={308} w={360} steps={9} fill={t.mid} />
      <Peak x={230} y={316} w={260} steps={6} fill={t.near} /><Peak x={570} y={316} w={280} steps={6} fill={t.near} />
      <path d="M0 306h800v34H0Z" fill={t.ground} />
      {Array.from({ length: 34 }, (_, i) => <path key={i} d={`M${12 + i * 24} ${316 + (i % 3) * 4}l6 6-6 6-6-6Z`} fill={t.bits[i % 3]} />)}
    </svg>
  )
}

/** Stepped-diamond band used as the one decorative border in the app. */
export const Band = ({ className = '', a = '#c1272d', b = '#facc15', c = '#16a34a' }) => (
  <svg className={className} width="100%" height="14" aria-hidden="true">
    <defs><pattern id={`band${a.slice(1)}`} width="42" height="14" patternUnits="userSpaceOnUse"><rect width="42" height="14" fill={a} /><path d="M21 1l3 3h3v6h-3l-3 3-3-3h-3V4h3Z" fill={b} /><path d="M0 1l4 6-4 6ZM42 1l-4 6 4 6Z" fill={c} /></pattern></defs>
    <rect width="100%" height="14" fill={`url(#band${a.slice(1)})`} />
  </svg>
)
