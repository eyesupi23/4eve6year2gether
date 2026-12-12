import { PixelArt } from '../../components/PixelArt'

/** แผ่นเสียงพิกเซล 12×12 (L = สีฉลากกลางแผ่น) */
const vinylRows = [
  '....KKKK....',
  '..KKKKKKKK..',
  '.KKKkkkkKKK.',
  '.KKkKKKKkKK.',
  'KKkKKLLKKkKK',
  'KKkKLLLLKkKK',
  'KKkKLLHLKkKK',
  'KKkKKLLKKkKK',
  '.KKkKKKKkKK.',
  '.KKKkkkkKKK.',
  '..KKKKKKKK..',
  '....KKKK....',
]

export function Vinyl({ label, spin = false, className = '' }: { label: string; spin?: boolean; className?: string }) {
  return (
    <span aria-hidden="true" className={`inline-block ${spin ? 'animate-[spin_4s_steps(8,end)_infinite]' : ''} ${className}`}>
      <PixelArt rows={vinylRows} colors={{ K: '#3d3132', k: '#6a5859', L: label, H: '#f1e5d1' }} className="block size-full" />
    </span>
  )
}

/** เครื่องเล่นแผ่นเสียงวางบนพื้นห้อง */
const playerRows = [
  '..............aa..',
  '..............a...',
  '..............a...',
  '..............aa..',
  'WWWWWWWWWWWWWWWWWW',
  'WwwwwwwwwwwwwwwwwW',
  'WwwwwwwwwwwwwoowwW',
  'WWWWWWWWWWWWWWWWWW',
  '.T..............T.',
]

export function RecordPlayer({ spinning = false, className = '' }: { spinning?: boolean; className?: string }) {
  return (
    <span aria-hidden="true" className={`relative inline-block aspect-[18/9] ${className}`}>
      <PixelArt
        rows={playerRows}
        colors={{ W: 'var(--color-wood-dark)', w: 'var(--color-wood)', o: 'var(--color-butter)', a: '#cbbba3', T: 'var(--color-wood-dark)' }}
        className="block size-full"
      />
      {/* แผ่นที่กำลังหมุนบนเครื่อง */}
      <Vinyl label="var(--color-blush)" spin={spinning} className="absolute bottom-[50%] left-[18%] w-[50%]" />
    </span>
  )
}
