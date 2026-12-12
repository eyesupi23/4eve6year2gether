import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import type { RoomDefinition } from '../rooms/registry'
import { PixelIcon } from './PixelIcon'
import { Holly, Wreath } from './decor/Christmas'
import { useSeason } from '../theme/season'

/** โคมไฟติดผนังข้างประตู */
function WallLamp() {
  return (
    <span aria-hidden="true" className="relative mb-[55%] hidden w-4 flex-col items-center sm:flex">
      <span className="h-1 w-2 bg-wood-dark" />
      <span className="h-4 w-4 bg-butter shadow-[0_0_16px_8px_rgb(243_207_142/0.45)]" />
      <span className="h-1 w-3 bg-wood-dark" />
      <span className="h-3 w-1 bg-wood-dark" />
    </span>
  )
}

type DoorProps = {
  room: Pick<RoomDefinition, 'slug' | 'doorLabel' | 'title' | 'doorColor' | 'emblem'>
  /** ลิงก์ปลายทาง (ค่าเริ่มต้น = /room/<slug>) */
  to?: string
  /** ประตูล็อก: กดไม่ได้ ใช้กับห้องที่ยังไม่เปิด */
  locked?: boolean
}

function DoorWrap({ room, to, locked, children }: DoorProps & { children: ReactNode }) {
  if (locked)
    return (
      <div role="img" aria-label={`${room.title} (ยังไม่เปิด)`} className="group flex cursor-not-allowed flex-col items-center">
        {children}
      </div>
    )
  return (
    <Link to={to ?? `/room/${room.slug}`} className="group flex flex-col items-center outline-none" aria-label={`เข้า${room.title}`}>
      {children}
    </Link>
  )
}

export function Door({ room, to, locked = false }: DoorProps) {
  const { christmas } = useSeason()
  return (
    <DoorWrap room={room} to={to} locked={locked}>
      {/* ป้ายแขวน */}
      <span className="relative z-10 mb-2 flex flex-col items-center">
        <span aria-hidden="true" className="flex w-14 justify-between">
          <span className="h-2 w-0.5 bg-wood-dark" />
          <span className="h-2 w-0.5 bg-wood-dark" />
        </span>
        {christmas && <Holly className="absolute -top-0.5 -right-2 z-10 w-5 sm:w-6" />}
        <span className="px-frame-flat flex min-h-9 items-center justify-center gap-0.5 bg-paper px-1.5 py-1 text-center text-[10px] leading-tight font-bold whitespace-nowrap text-ink sm:gap-1.5 sm:px-3 sm:text-base">
          <PixelIcon name={locked ? 'lock' : room.emblem} className="size-3 shrink-0 text-roof sm:size-3.5" />
          {room.doorLabel}
        </span>
      </span>

      <span className="flex items-end gap-1.5 sm:gap-2">
        <WallLamp />

        {/* วงกบไม้ */}
        <span className="px-arch block w-20 bg-wood-dark p-1.5 group-focus-visible:bg-roof sm:w-32 sm:p-2">
          <span className="px-arch relative block aspect-[3/5] w-full bg-[#5a423a] [perspective:600px]">
            {/* แสงอุ่น ๆ ในห้อง */}
            <span className="px-arch absolute inset-1 bg-[radial-gradient(circle_at_50%_70%,var(--color-paper),var(--color-glow)_70%)]" />
            {/* บานประตู */}
            <span
              className={`px-arch absolute inset-1 origin-left transition-transform duration-300 ease-[steps(4)] ${
                locked ? '' : 'group-hover:[transform:rotateY(-62deg)] group-focus-visible:[transform:rotateY(-62deg)]'
              }`}
              style={{ backgroundColor: room.doorColor }}
            >
              {/* หน้าต่างกลมเล็ก ๆ */}
              <span className="absolute top-[13%] left-1/2 grid aspect-square w-[38%] -translate-x-1/2 place-items-center rounded-full border-4 border-paper/80 bg-[radial-gradient(circle,var(--color-paper),var(--color-glow))]">
                <span className="absolute inset-y-0 left-1/2 w-0.5 -translate-x-1/2 bg-paper/80" />
                <span className="absolute inset-x-0 top-1/2 h-0.5 -translate-y-1/2 bg-paper/80" />
              </span>
              {/* ลูกฟักล่าง */}
              <span className="absolute inset-x-[16%] bottom-[8%] h-[34%] border-4 border-white/30" />
              {christmas ? (
                /* พวงหรีด */
                <Wreath className="absolute bottom-[14%] left-1/2 w-[40%] -translate-x-1/2" />
              ) : (
                /* หัวใจเล็ก ๆ */
                <span className="absolute bottom-[19%] left-1/2 -translate-x-1/2 text-paper/80">
                  <PixelIcon name={locked ? 'lock' : 'heart'} className="size-3 sm:size-4" />
                </span>
              )}
              {/* ลูกบิด */}
              <span className="absolute top-[56%] right-[11%] size-2.5 rounded-full bg-butter shadow-[1px_1px_0_0_var(--color-wood-dark)] sm:size-3" />
            </span>
          </span>
        </span>

        <WallLamp />
      </span>
      {/* พรมเช็ดเท้า */}
      <span
        aria-hidden="true"
        className={`-mt-0.5 block h-2 w-[70%] rounded-[2px] ${christmas ? 'bg-holly/80 shadow-[0_-2px_0_0_var(--color-snow)]' : 'bg-roof-dark/70'}`}
      />
    </DoorWrap>
  )
}
