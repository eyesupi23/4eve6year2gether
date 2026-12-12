import { useState } from 'react'
import { RoomScene } from '../../components/RoomScene'
import { PixelButton } from '../../components/PixelButton'
import { PixelIcon } from '../../components/PixelIcon'
import { SvgIcon } from '../../components/SvgIcon'
import { Modal } from '../../components/Modal'
import { Plant } from '../../components/decor/Decor'
import { ChristmasTree } from '../../components/decor/Christmas'
import { useNotes } from '../../hooks/useNotes'
import { useSeason } from '../../theme/season'
import { BigBoard } from './BigBoard'
import { AddNoteForm } from './AddNoteForm'
import { MiniBoard } from './MiniBoard'

type View = { kind: 'board' } | { kind: 'write'; fromBoard: boolean }

/** โต๊ะเขียนโน้ต: กระดาษ ดินสอ แก้วชา โคมไฟ */
function WritingDesk({ onWrite }: { onWrite: () => void }) {
  return (
    <button type="button" onClick={onWrite} className="group flex flex-col items-center outline-none">
      {/* <span className="px-frame-flat mb-4 inline-flex min-h-11 items-center gap-2 bg-mint px-4 font-semibold text-ink transition-transform group-hover:-translate-y-0.5 group-hover:bg-[#bdd0b2] group-active:translate-y-0.5">
        <SvgIcon src="/icon/edit.svg" className="size-5" /> เขียนโน๊ต
      </span> */}
      <span aria-hidden="true" className="flex h-10 w-44 items-end justify-center gap-3 sm:w-56">
        {/* โคมไฟ */}
        <span className="flex flex-col items-center">
          <span className="h-3 w-6 bg-butter shadow-[0_0_14px_6px_rgb(243_207_142/0.45)] [clip-path:polygon(20%_0,80%_0,100%_100%,0_100%)]" />
          <span className="h-5 w-1 bg-wood-dark" />
          <span className="h-1 w-4 bg-wood-dark" />
        </span>
        {/* ปึกกระดาษโน้ต + ดินสอ */}
        <span className="relative mb-0.5">
          <span className="block h-1.5 w-10 bg-[#dcbcb4]" />
          <span className="block h-1.5 w-10 bg-[#e8d9a0]" />
          <span className="absolute -top-1.5 left-2 h-1 w-9 rotate-[-12deg] bg-roof" />
        </span>
        {/* แก้วชา */}
        <span className="relative mb-0.5 h-4 w-3.5 bg-paper">
          <span className="absolute top-1 -right-1.5 h-2 w-1.5 border-2 border-l-0 border-paper" />
        </span>
      </span>
      <span aria-hidden="true" className="block h-3 w-48 border-b-4 border-wood-dark bg-wood sm:w-60" />
      <span aria-hidden="true" className="flex w-40 justify-between sm:w-52">
        <span className="h-9 w-2 bg-wood-dark" />
        <span className="h-9 w-2 bg-wood-dark" />
      </span>
    </button>
  )
}

export default function MessageBoardRoom() {
  const { status, notes, total, hasMore, loadingMore, moreError, freshId, reload, loadMore, add } = useNotes()
  const { christmas } = useSeason()
  const [view, setView] = useState<View | null>(null)

  const modalTitle = view?.kind === 'write' ? 'เขียนโน้ตแปะกระดาน' : 'กระดานข้อความ'

  return (
    <RoomScene
      title="TO...4EVE"
      emblem="note"
      description="กดที่กระดานเพื่ออ่านและเขียนข้อความ"
      floor={
        <div className="relative mx-auto max-w-3xl">
          {/* พรม */}
          <div
            aria-hidden="true"
            className="absolute inset-x-[12%] top-[45%] bottom-[-10%] rounded-[50%] border-4 border-rug-dark bg-rug outline-4 outline-offset-[-12px] outline-paper/60 outline-dashed"
          />
          <div className="relative flex items-end justify-between gap-2">
            <Plant className="mb-2 origin-bottom scale-125" />
            <WritingDesk onWrite={() => setView({ kind: 'write', fromBoard: false })} />
            {christmas ? <ChristmasTree className="mb-1 h-24 sm:h-32" /> : <Plant className="mb-2 origin-bottom scale-125" />}
          </div>
        </div>
      }
    >
      {status === 'error' ? (
        <div className="grid place-items-center py-16 text-center">
          <p className="rounded-[2px] bg-paper/90 px-3 py-1 font-semibold">โหลดโน้ตไม่สำเร็จ</p>
          <PixelButton variant="secondary" className="mt-4" onClick={reload}>
            ลองโหลดอีกครั้ง
          </PixelButton>
        </div>
      ) : (
        <MiniBoard
          notes={notes}
          total={total}
          christmas={christmas}
          loading={status === 'loading'}
          onOpen={() => setView({ kind: 'board' })}
        />
      )}

      <Modal open={view !== null} onClose={() => setView(null)} title={modalTitle} size="lg" className="animate-zoom">
        {view?.kind === 'board' && (
          <div>
            <BigBoard
              notes={notes}
              total={total}
              loading={status === 'loading'}
              loadingMore={loadingMore}
              moreError={moreError}
              hasMore={hasMore}
              freshId={freshId}
              onLoadMore={loadMore}
            />
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              {/* <p className="text-sm text-ink/70">
                {total > 0 ? `${total.toLocaleString('th-TH')} โน้ต · ใหม่ล่าสุดอยู่บนสุด เลื่อนลงเพื่อดูต่อ` : ''}
              </p> */}
              <PixelButton onClick={() => setView({ kind: 'write', fromBoard: true })}>
                <SvgIcon src="/icon/edit.svg" className="size-5" /> เขียนโน้ต
              </PixelButton>
            </div>
          </div>
        )}

        {view?.kind === 'write' && (
          <div>
            <AddNoteForm onSubmit={add} onDone={() => setView({ kind: 'board' })} />
            {view.fromBoard && (
              <button
                type="button"
                className="mt-3 inline-flex min-h-10 items-center gap-1 text-sm font-semibold text-ink/70 hover:text-ink"
                onClick={() => setView({ kind: 'board' })}
              >
                <PixelIcon name="prev" className="size-3" /> กลับไปที่กระดาน
              </button>
            )}
          </div>
        )}
      </Modal>
    </RoomScene>
  )
}
