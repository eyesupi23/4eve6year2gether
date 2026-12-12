import { PixelIcon } from './PixelIcon'
import { useSeason } from '../theme/season'

/** ปุ่มลอยมุมขวาล่าง เปิด/ปิดธีมคริสต์มาส */
export function SeasonToggle() {
  const { christmas, setSeason } = useSeason()
  return (
    <button
      type="button"
      onClick={() => setSeason(christmas ? 'none' : 'christmas')}
      aria-pressed={christmas}
      title={christmas ? 'ปิดธีมคริสต์มาส' : 'เปิดธีมคริสต์มาส'}
      className={`px-frame fixed right-4 bottom-[calc(1rem+env(safe-area-inset-bottom,0px))] z-40 inline-flex min-h-11 items-center gap-2 px-3 font-semibold transition-transform active:translate-y-1 ${
        christmas ? 'bg-holly text-snow hover:bg-holly-dark' : 'bg-paper text-ink hover:bg-white'
      }`}
    >
      <PixelIcon name="snow" className="size-4" />
      <span className="hidden text-sm sm:inline">คริสต์มาส</span>
      <span className="sr-only sm:hidden">ธีมคริสต์มาส</span>
    </button>
  )
}
