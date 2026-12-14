import { useEffect, useRef, useState } from 'react'
import type { Note } from '../../services'
import { Modal } from '../../components/Modal'
import { PixelButton } from '../../components/PixelButton'
import { NotePaper, StickyNote, paperOf } from './StickyNote'

type Props = {
  notes: Note[]
  total: number
  loading: boolean
  loadingMore: boolean
  moreError: boolean
  hasMore: boolean
  freshId: string | null
  onLoadMore: () => void
}

/**
 * กระดานใหญ่: โน้ตเรียงใหม่ล่าสุดก่อน เลื่อนลงจนสุดแล้วโหลดหน้าถัดไปเอง (lazy load)
 */
export function BigBoard({ notes, total, loading, loadingMore, moreError, hasMore, freshId, onLoadMore }: Props) {
  const scrollRef = useRef<HTMLDivElement>(null)
  const sentinelRef = useRef<HTMLDivElement>(null)
  /** โน้ตที่กดเปิดอ่านเต็ม */
  const [reading, setReading] = useState<Note | null>(null)

  useEffect(() => {
    const root = scrollRef.current
    const sentinel = sentinelRef.current
    if (!root || !sentinel || !hasMore || loadingMore || moreError) return
    const io = new IntersectionObserver((entries) => entries.some((e) => e.isIntersecting) && onLoadMore(), {
      root,
      rootMargin: '0px 0px 240px 0px',
    })
    io.observe(sentinel)
    return () => io.disconnect()
  }, [hasMore, loadingMore, moreError, onLoadMore, notes.length])

  /** สำรอง: เช็กตอนเลื่อนด้วย เผื่อเบราว์เซอร์ที่ IntersectionObserver ทำงานช้า */
  function handleScroll() {
    const el = scrollRef.current
    if (!el || !hasMore || loadingMore || moreError) return
    if (el.scrollHeight - el.scrollTop - el.clientHeight < 240) onLoadMore()
  }

  return (
    <div className="bg-wood p-2 sm:p-3">
      <div ref={scrollRef} onScroll={handleScroll} className="cork max-h-[62dvh] overflow-y-auto overscroll-contain p-4 sm:p-6">
        {notes.length > 0 ? (
          <>
            <ul aria-label={`โน้ตบนกระดาน ใหม่ล่าสุดก่อน (${total} โน้ต)`} className="grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-5 md:grid-cols-4">
              {notes.map((n) => (
                <li key={n.id}>
                  <StickyNote note={n} fresh={n.id === freshId} onOpen={() => setReading(n)} />
                </li>
              ))}
            </ul>

            <div ref={sentinelRef} className="pt-6 text-center text-sm font-semibold text-ink/80" aria-live="polite">
              {loadingMore && <span className="rounded-[2px] bg-paper/85 px-2 py-0.5">กำลังโหลดโน้ตเพิ่ม…</span>}
              {moreError && (
                <PixelButton variant="secondary" onClick={onLoadMore} className="min-h-9 py-1 text-sm">
                  โหลดไม่สำเร็จ ลองอีกครั้ง
                </PixelButton>
              )}
              {!hasMore && notes.length > 4 && (
                <span className="rounded-[2px] bg-paper/85 px-2 py-0.5">อ่านครบทุกโน้ตแล้ว</span>
              )}
            </div>
          </>
        ) : (
          <p className="py-12 text-center font-semibold text-ink">
            {loading ? 'กำลังโหลดโน้ต…' : 'กระดานยังว่างอยู่ แปะโน้ตแรกได้เลย'}
          </p>
        )}
      </div>

      {/* อ่านโน้ตเต็ม ๆ (ซ้อนบนหน้าต่างกระดาน กด Esc / ปิด แล้วกลับมาที่กระดานเหมือนเดิม) */}
      <Modal
        open={reading !== null}
        onClose={() => setReading(null)}
        title={reading?.author ? `โน้ตจาก ${reading.author}` : 'โน้ต'}
        className="animate-zoom"
      >
        {reading && (
          <div className="-rotate-1 shadow-[4px_6px_0_0_rgb(74_53_48/0.3)]">
            <NotePaper
              size="large"
              message={reading.message}
              stickers={reading.stickers}
              author={reading.author}
              color={paperOf(reading.id)}
            />
          </div>
        )}
      </Modal>
    </div>
  )
}
