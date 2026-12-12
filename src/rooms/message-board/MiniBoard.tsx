import { PixelIcon } from '../../components/PixelIcon'
import type { Note } from '../../services'
import { hashString } from '../../lib/random'
import { papers } from './StickyNote'
import { ItemSticker } from '../../components/ItemSticker'

const MAX_PREVIEW = 12

type Props = {
  notes: Note[]
  total: number
  christmas: boolean
  loading: boolean
  onOpen: () => void
}

/** กระดานจำลองจิ๋วแขวนผนัง: เห็นโน้ตจิ๋ว ๆ แปะอยู่ กดเพื่อเปิดกระดานใหญ่ */
export function MiniBoard({ notes, total, christmas, loading, onOpen }: Props) {
  const preview = notes.slice(0, MAX_PREVIEW)

  return (
    <button
      type="button"
      onClick={onOpen}
      aria-label={`เปิดกระดานข้อความ (${total} โน้ต)`}
      className="group relative mx-auto flex w-full max-w-md flex-col items-center outline-none"
    >
      {/* ตะปู + เชือกแขวน */}
      <span aria-hidden="true" className="relative z-10 block size-3 bg-wood-dark shadow-[1px_1px_0_0_rgb(74_53_48/0.4)]" />
      <svg aria-hidden="true" viewBox="0 0 100 20" preserveAspectRatio="none" className="-mt-1 block h-7 w-[70%]">
        <path d="M50 1 L4 19 M50 1 L96 19" stroke="var(--color-wood-dark)" strokeWidth="2" vectorEffect="non-scaling-stroke" fill="none" />
      </svg>

      <span className="relative block w-full origin-top -rotate-1 transition-transform duration-200 ease-[steps(3)] group-hover:-translate-y-1 group-hover:rotate-0 group-focus-visible:rotate-0">
        {/* โบว์ด้านบน */}
        <span
          aria-hidden="true"
          className="absolute -top-4 left-1/2 z-10 grid size-10 -translate-x-1/2 place-items-center bg-blush text-ink shadow-[2px_2px_0_0_rgb(74_53_48/0.35)]"
        >
          <PixelIcon name="heart" className="size-5" />
        </span>

        {/* กรอบไม้ */}
        <span className="relative block bg-wood p-2 shadow-[5px_8px_0_0_rgb(74_53_48/0.3)] group-focus-visible:outline-3 group-focus-visible:outline-offset-4 group-focus-visible:outline-glow group-focus-visible:outline-dashed sm:p-2.5">
          {christmas && (
            <span
              aria-hidden="true"
              className="absolute inset-x-0 -top-1 h-2.5 bg-snow [clip-path:polygon(0_0,100%_0,100%_60%,92%_100%,84%_50%,74%_100%,62%_45%,50%_100%,38%_50%,26%_100%,14%_55%,6%_100%,0_60%)]"
            />
          )}
          <span className={`cork relative grid aspect-[4/3] grid-cols-4 content-center gap-2 p-3 sm:gap-2.5 sm:p-4 ${loading ? 'opacity-70' : ''}`}>
            {preview.map((n) => {
              const h = hashString(n.id)
              return (
                <span
                  key={n.id}
                  aria-hidden="true"
                  className="relative flex aspect-square flex-col justify-center gap-[3px] px-[18%] shadow-[1px_2px_0_0_rgb(74_53_48/0.3)]"
                  style={{ backgroundColor: papers[h % papers.length], transform: `rotate(${(h % 9) - 4}deg)` }}
                >
                  <span className="absolute top-0.5 left-1/2 size-1 -translate-x-1/2 bg-roof" />
                  {n.stickers?.[0] && <ItemSticker item={n.stickers[0]} className="absolute -top-1.5 -left-1.5 size-4 sm:size-5" />}
                  {n.stickers?.[1] && <ItemSticker item={n.stickers[1]} className="absolute -right-1.5 -bottom-1.5 size-4 sm:size-5" />}
                  <span className="h-[2px] w-full bg-ink/25" />
                  <span className="h-[2px] w-3/4 bg-ink/25" />
                </span>
              )
            })}
            {!loading && notes.length === 0 && (
              <span className="col-span-4 text-center text-sm font-semibold text-ink/70">ยังว่างอยู่ แปะโน้ตแรกได้เลย</span>
            )}
          </span>
        </span>
      </span>

      {/* ป้ายบอกให้กด */}
      {/* <span className="px-frame-flat mt-5 inline-flex items-center gap-2 bg-paper px-3 py-1 text-sm font-semibold text-ink transition-transform group-hover:-translate-y-0.5 sm:text-base">
        <PixelIcon name="note" className="size-4 text-roof" />
        กดเพื่อดูกระดานใกล้ ๆ
        {total > 0 && <span className="text-ink/60">· {total.toLocaleString('th-TH')} โน้ต</span>}
      </span> */}
    </button>
  )
}
