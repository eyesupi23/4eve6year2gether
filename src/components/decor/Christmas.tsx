import type { CSSProperties } from 'react'
import { PixelArt } from '../PixelArt'

/** ของตกแต่งธีมคริสต์มาส (โทนหม่น เข้ากับบ้าน) */

const pine = { G: '#6f8f6a', g: '#56735a' }

const treeRows = [
  '.......S.......',
  '......SSS......',
  '.......S.......',
  '......GGG......',
  '.....GGRGG.....',
  '....GgGGGLG....',
  '...GGGGgGGGG...',
  '.....GGGGG.....',
  '....GLGGGgG....',
  '...GGgGRGGGG...',
  '..GgGBGGGGLGG..',
  '.GGGGGGgGGGGRG.',
  '....GGGGGGG....',
  '...GGRGGGgGG...',
  '..GGgGGGLGGGG..',
  '.GBGGGgGGGGRGG.',
  'GGGGLGGGBGGGgGG',
  '......TTT......',
  '......TTT......',
]

/** ต้นคริสต์มาสพิกเซล ไฟกระพริบ + กล่องของขวัญ */
export function ChristmasTree({ className = '', gifts = true }: { className?: string; gifts?: boolean }) {
  return (
    <span aria-hidden="true" className={`inline-block aspect-[15/19] ${className}`}>
      <span className="relative block h-full">
        <PixelArt
          rows={treeRows}
          colors={{ ...pine, S: '#f3cf8e', R: '#c0605e', B: '#a9bccd', L: '#f6e3a8', T: '#745038' }}
          blink="LS"
          className="block h-full w-full"
        />
        {gifts && (
          <>
            <Gift color="#c0605e" ribbon="#f0da9e" className="absolute bottom-0 -left-[18%] w-[30%]" />
            <Gift color="#a9bccd" ribbon="#fbf3e4" className="absolute -right-[14%] bottom-0 w-[24%]" />
          </>
        )}
      </span>
    </span>
  )
}

export function Gift({ color, ribbon, className = '' }: { color: string; ribbon: string; className?: string }) {
  return (
    <PixelArt
      rows={['.r...r.', '..r.r..', 'XXXrXXX', 'XXXrXXX', 'rrrrrrr', 'XXXrXXX', 'XXXrXXX']}
      colors={{ X: color, r: ribbon }}
      className={className}
    />
  )
}

/** พวงหรีด */
export function Wreath({ className = '' }: { className?: string }) {
  return (
    <PixelArt
      rows={['..GGGG..', '.GRGGgG.', 'GG....GG', 'Gg....GR', 'RG....gG', 'GG....GG', '.GgRRGG.', '..R..R..']}
      colors={{ ...pine, R: '#c0605e' }}
      className={className}
    />
  )
}

/** ถุงเท้าคริสต์มาสแขวนเตาผิง */
export function Stocking({ color = '#c0605e', className = '' }: { color?: string; className?: string }) {
  return (
    <PixelArt
      rows={['WWWW..', 'XXXX..', 'XXXX..', 'XdXX..', 'XXXXXX', 'XXXXdX', '.XXXX.']}
      colors={{ W: '#fbf7f0', X: color, d: '#f0da9e' }}
      className={className}
    />
  )
}

/** ใบฮอลลี่ + ผลแดง วางมุมป้าย */
export function Holly({ className = '' }: { className?: string }) {
  return (
    <PixelArt
      rows={['GG....GG', 'GGG..GGG', '.GGRRGG.', '...RR...']}
      colors={{ G: '#6f8f6a', R: '#c0605e' }}
      className={className}
    />
  )
}

const baubles = ['var(--color-holly)', 'var(--color-butter)', 'var(--color-dusty)']

/** พวงมาลัยใบสนห้อยเป็นช่วง ๆ พร้อมลูกบอลประดับ */
export function Garland({ swags = 6, className = '' }: { swags?: number; className?: string }) {
  return (
    <div aria-hidden="true" className={`pointer-events-none flex ${className}`}>
      {Array.from({ length: swags }, (_, i) => (
        <span key={i} className="relative h-4 flex-1 rounded-b-[50%] border-b-[6px] border-pine sm:h-5">
          {i < swags - 1 && (
            <span
              className="absolute top-0 -right-1.5 size-3 shadow-[1px_1px_0_0_rgb(74_53_48/0.35)]"
              style={{ backgroundColor: baubles[i % baubles.length] }}
            />
          )}
        </span>
      ))}
    </div>
  )
}

/** หิมะตกทั้งหน้าจอ (ไม่บังการคลิก) */
const flakes = Array.from({ length: 26 }, (_, i) => ({
  left: `${(i * 37 + 11) % 100}%`,
  size: i % 3 === 0 ? 4 : 3,
  delay: `${-((i * 1.7) % 11).toFixed(1)}s`,
  duration: `${9 + (i % 5) * 1.5}s`,
  drift: `${i % 2 ? 14 : -14}px`,
  opacity: 0.55 + (i % 4) * 0.1,
}))

export function Snowfall() {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-30 overflow-hidden">
      {flakes.map((f, i) => (
        <span
          key={i}
          className="absolute -top-3 animate-snow bg-snow"
          style={
            {
              left: f.left,
              width: f.size,
              height: f.size,
              opacity: f.opacity,
              animationDelay: f.delay,
              animationDuration: f.duration,
              '--drift': f.drift,
            } as CSSProperties
          }
        />
      ))}
    </div>
  )
}
