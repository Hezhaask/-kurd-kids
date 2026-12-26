import { pic } from './pic'

const INK = '#2b2118'
const TILE: Record<string, string> = {
  kew: '#fed7aa', goat: '#bbf7d0', rabbit: '#fbcfe8', fox: '#bae6fd', bear: '#fde68a', deer: '#d9f99d', lion: '#fecaca', eagle: '#c7d2fe', qaspa: '#facc15',
}
const Eyes = ({ y, dx, r = 5.5 }: { y: number; dx: number; r?: number }) => (
  <>{[-dx, dx].map((d) => <g key={d}><circle cx={50 + d} cy={y} r={r} fill={INK} /><circle cx={51.8 + d} cy={y - 2} r={r * 0.35} fill="#fff" /></g>)}</>
)
const Smile = ({ y, w }: { y: number; w: number }) => <path d={`M${50 - w} ${y}q${w} ${w} ${w * 2} 0`} fill="none" stroke={INK} strokeWidth="2.6" strokeLinecap="round" />

/** Drawn stand-in, used until there is an img/av-lion.webp. */
const Lion = () => (
  <svg viewBox="0 0 100 100" className="size-full">
  <>
    {Array.from({ length: 12 }, (_, i) => <circle key={i} cx={50 + 33 * Math.cos(i * 0.5236)} cy={52 + 33 * Math.sin(i * 0.5236)} r="13" fill={i % 2 ? '#a8501a' : '#c2621f'} />)}
    <circle cx="50" cy="52" r="30" fill="#f7b844" /><ellipse cx="50" cy="66" rx="14" ry="11" fill="#fff1d2" />
    <Eyes y={48} dx={12} /><path d="M43 59h14l-7 7Z" fill={INK} /><Smile y={69} w={6} />
  </>
  </svg>
)

/** bare drops the coloured tile, for animals that stand in a scene. */
export const Avatar = ({ id, size = 56, bare = false }: { id: string; size?: number; bare?: boolean }) => {
  const src = pic(`av-${id}`)
  if (bare && src) return <img src={src} alt="" draggable={false} width={size} height={size} className="object-contain object-bottom" style={{ width: size, height: size }} />
  return (
    <span aria-hidden="true" className="inline-grid shrink-0 align-middle place-items-center overflow-hidden" style={{ width: size, height: size, borderRadius: '30%', background: TILE[id] ?? TILE.kew }}>
      {src ? <img src={src} alt="" draggable={false} className="size-full object-contain object-bottom" style={{ paddingTop: '6%' }} /> : <Lion />}
    </span>
  )
}

type Lid = [cx: number, cy: number, rx: number, ry: number]
/** Where the eyes sit in each picture, in pixels of that picture. */
const POSE = {
  happy: { w: 434, h: 520, lids: [[171.5, 114, 19, 20.5], [263, 118.5, 21.5, 22.5]] as Lid[] },
  think: { w: 247, h: 360, lids: [[120, 81, 16.5, 16], [183.5, 79, 12.5, 15]] as Lid[] },
}

/** Qaspa the partridge (کەو), in a jamana headscarf and a sash. It blinks, waves its wing, and with cheer it jumps for joy. */
export function Qaspa({ size = 160, mood = 'happy', wave = false, cheer = false, className = '' }: { size?: number; mood?: 'happy' | 'think'; wave?: boolean; cheer?: boolean; className?: string }) {
  const { w, h, lids } = POSE[mood]
  return (
    <span aria-hidden="true" className={`qaspa block ${cheer ? 'cheer' : wave ? 'wave' : ''} ${className}`} style={{ width: size, height: size * 1.1 }}>
      <span className="qaspa-body" style={{ aspectRatio: `${w} / ${h}` }}>
        {mood === 'happy' && <img className="qaspa-wing" src={pic('qaspa-wing')} alt="" draggable={false} />}
        <img className="absolute inset-0 size-full" src={pic(mood === 'think' ? 'qaspa-think' : 'qaspa-body')} alt="" draggable={false} />
        <svg className="qaspa-lids absolute inset-0 size-full" viewBox={`0 0 ${w} ${h}`}>
          {lids.map(([x, y, a, b]) => <g key={x}><ellipse cx={x} cy={y} rx={a} ry={b} fill="#cdb79b" /><path d={cheer ? `M${x - a * 0.72} ${y + b * 0.3}Q${x} ${y - b * 0.85} ${x + a * 0.72} ${y + b * 0.3}` : `M${x - a * 0.85} ${y + b * 0.15}Q${x} ${y + b * 0.85} ${x + a * 0.85} ${y + b * 0.15}`} fill="none" stroke={INK} strokeWidth={w / 90} strokeLinecap="round" /></g>)}
        </svg>
      </span>
    </span>
  )
}
