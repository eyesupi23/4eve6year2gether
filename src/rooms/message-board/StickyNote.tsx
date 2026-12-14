import type { ItemName } from '../../data/members'
import type { Note } from '../../services'
import { hashString } from '../../lib/random'
import { ItemSticker } from '../../components/ItemSticker'

export const papers = ['#e8d9a0', '#dcbcb4', '#b9c6c9', '#c3cba8', '#e2c39b']

/** สีกระดาษคงที่ตาม id */
export const paperOf = (id: string) => papers[hashString(id) % papers.length]

type PaperProps = {
  message: string
  stickers?: ItemName[]
  author?: string
  color: string
  /** 'note' = บนกระดาน, 'large' = ตอนอ่านเต็ม ๆ / ตัวอย่างในฟอร์ม */
  size?: 'note' | 'large'
  className?: string
}

/** หน้าตากระดาษโน้ต: หมุดกลาง สติกเกอร์กิมมิกมุมซ้ายบน/ขวาล่าง ข้อความ และชื่อคนเขียน */
export function NotePaper({ message, stickers = [], author, color, size = 'note', className = '' }: PaperProps) {
  const [left, right] = stickers
  const large = size === 'large'
  const sticker = large ? 'size-12 sm:size-14' : 'size-8 sm:size-9'
  // บนกระดานกระดาษเป็นจัตุรัส: ข้อความยาวตัดที่ 4 บรรทัด (…) กดโน้ตเพื่ออ่านเต็ม
  return (
    <span
      className={`relative flex flex-col items-center justify-center text-center text-ink ${
        large ? 'min-h-48 px-8 pt-12 pb-8' : 'aspect-square w-full px-3 pt-6 pb-4'
      } ${className}`}
      style={{ backgroundColor: color }}
    >
      {/* หมุด */}
      <span aria-hidden="true" className="absolute top-1.5 left-1/2 size-3 -translate-x-1/2 bg-roof shadow-[2px_2px_0_0_var(--color-ink)]" />
      {left && <ItemSticker item={left} className={`absolute -top-2 -left-2 -rotate-12 ${sticker}`} />}
      {right && <ItemSticker item={right} className={`absolute -right-2 -bottom-2 rotate-12 ${sticker}`} />}
      <span
        className={`font-semibold break-words ${
          large ? 'text-xl leading-relaxed sm:text-2xl' : 'line-clamp-4 text-[0.95rem] leading-snug'
        } ${message ? '' : 'text-ink/35'}`}
      >
        {message || 'ข้อความของคุณ'}
      </span>
      {author && (
        <span className={`mt-1.5 max-w-[75%] truncate text-ink/65 ${large ? 'text-base' : 'text-xs'}`}>— {author}</span>
      )}
    </span>
  )
}

/** โน้ตบนกระดานใหญ่ ข้อความยาวจะถูกตัด กดเพื่อเปิดอ่านเต็ม */
export function StickyNote({ note, fresh, onOpen }: { note: Note; fresh: boolean; onOpen: () => void }) {
  const h = hashString(note.id)
  const tilt = `${(h % 7) - 3}deg`
  return (
    <button
      type="button"
      onClick={onOpen}
      style={{ transform: `rotate(${tilt})`, ['--tilt' as string]: tilt }}
      className={`relative block w-full cursor-pointer shadow-[4px_6px_0_0_rgb(74_53_48/0.3)] transition-transform duration-150 hover:-translate-y-0.5 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-glow focus-visible:outline-dashed ${
        fresh ? 'animate-pop' : ''
      }`}
      aria-label={`อ่านโน้ต${note.author ? `จาก ${note.author}` : ''}: ${note.message}`}
    >
      <NotePaper message={note.message} stickers={note.stickers} author={note.author} color={paperOf(note.id)} />
    </button>
  )
}
