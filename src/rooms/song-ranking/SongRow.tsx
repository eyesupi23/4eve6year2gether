import { PixelIcon } from '../../components/PixelIcon'
import type { RankedSong } from './rank'

/** ป้ายอันดับ 1–3 สีทอง เงิน ทองแดง (โทนหม่นเข้ากับบ้าน) */
export const medal: Record<number, string> = {
  1: 'bg-butter text-ink',
  2: 'bg-[#dcd6cc] text-ink',
  3: 'bg-[#d9ae8a] text-ink',
}

type Props = {
  song: RankedSong
  liked: boolean
  busy: boolean
  onToggle: () => void
  /** มีลิงก์ YouTube → มีปุ่มเล่น */
  onPlay?: () => void
  /** เพลงนี้คือเพลงที่เลือกอยู่ในเครื่องเล่น */
  isCurrent?: boolean
  /** กำลังเล่นอยู่ (ไม่ได้หยุดไว้) */
  isPlaying?: boolean
}

/** ไอคอนหยุดชั่วคราว (สองขีด) */
export function PauseIcon({ className = 'size-4' }: { className?: string }) {
  return (
    <span aria-hidden="true" className={`flex items-center justify-center gap-[18%] ${className}`}>
      <span className="h-[80%] w-[26%] bg-current" />
      <span className="h-[80%] w-[26%] bg-current" />
    </span>
  )
}

/** แถวเพลงบนแผ่นรายชื่อ (กระดาษในกรอบไม้) */
export function SongRow({ song, liked, busy, onToggle, onPlay, isCurrent = false, isPlaying = false }: Props) {
  const top = song.likes > 0 && song.rank <= 3
  return (
    <li
      className={`-mx-2 flex items-center gap-3 border-b-2 border-dashed border-wood/40 px-2 py-2.5 last:border-b-0 sm:gap-4 ${
        isCurrent ? 'bg-blush/30' : ''
      }`}
      aria-current={isCurrent ? 'true' : undefined}
    >
      <span
        className={`grid size-9 shrink-0 place-items-center font-pixel text-[10px] shadow-[2px_2px_0_0_rgb(74_53_48/0.2)] sm:size-10 sm:text-xs ${
          top ? medal[song.rank] : 'bg-wall-dark text-ink/70'
        }`}
        aria-label={`อันดับ ${song.rank}`}
      >
        {song.rank === 1 && song.likes > 0 ? <PixelIcon name="crown" className="size-4" /> : song.rank}
      </span>

      <div className="min-w-0 flex-1">
        <p className="leading-snug font-semibold break-words text-ink sm:text-lg">{song.title}</p>
        {(song.year || song.album) && <p className="text-sm text-ink/55">{[song.year, song.album].filter(Boolean).join(' / ')}</p>}
        {isCurrent && (
          <p className="mt-0.5 inline-flex items-center gap-1 text-xs font-semibold text-roof">
            <PixelIcon name="music" className={`size-3 ${isPlaying ? 'animate-bob' : ''}`} />
            {isPlaying ? 'กำลังเล่น' : 'หยุด'}
          </p>
        )}
      </div>

      {onPlay && (
        <button
          type="button"
          onClick={onPlay}
          aria-label={isCurrent && isPlaying ? `หยุดเพลง ${song.title}` : `เล่นเพลง ${song.title}`}
          className={`grid size-10 shrink-0 place-items-center shadow-[2px_2px_0_0_rgb(74_53_48/0.2)] transition-transform active:translate-y-0.5 ${
            isCurrent ? 'bg-roof text-paper' : 'bg-wall-dark text-roof hover:bg-blush/60'
          }`}
        >
          {isCurrent && isPlaying ? <PauseIcon className="size-4" /> : <PixelIcon name="next" className="size-5" />}
        </button>
      )}

      <button
        type="button"
        onClick={onToggle}
        disabled={busy}
        aria-pressed={liked}
        aria-label={liked ? `เอาหัวใจออกจากเพลง ${song.title}` : `กดหัวใจให้เพลง ${song.title}`}
        className={`flex min-h-11 w-20 shrink-0 items-center justify-end gap-1.5 px-2 font-semibold transition-transform active:scale-90 sm:w-24 ${
          liked ? 'text-roof' : 'text-ink/40 hover:text-roof'
        }`}
      >
        <PixelIcon name={liked ? 'heart' : 'heartOutline'} className="size-5 sm:size-6" />
        <span className="text-ink tabular-nums">{song.likes.toLocaleString('th-TH')}</span>
      </button>
    </li>
  )
}
