import { PixelIcon, type IconName } from '../PixelIcon'
import { useSeason } from '../../theme/season'

/** ของตกแต่งบ้านที่ใช้ร่วมกันทั้งโถงและในห้อง */

const buntingColors = ['var(--color-blush)', 'var(--color-butter)', 'var(--color-sage)', 'var(--color-dusty)']
const xmasBunting = ['var(--color-holly)', 'var(--color-snow)', 'var(--color-pine)', 'var(--color-butter)']

/** ธงราวสามเหลี่ยมพาดผนัง (คริสต์มาส = แดง ขาว เขียว ทอง) */
export function Bunting({ count = 18 }: { count?: number }) {
  const { christmas } = useSeason()
  const colors = christmas ? xmasBunting : buntingColors
  return (
    <div aria-hidden="true" className="absolute inset-x-0 top-4 flex justify-around px-2">
      <span className="absolute inset-x-0 top-0 h-0.5 bg-wood-dark/60" />
      {Array.from({ length: count }, (_, i) => (
        <span
          key={i}
          className={`h-5 w-5 [clip-path:polygon(0_0,100%_0,50%_100%)] sm:h-7 sm:w-6 ${i % 2 ? 'hidden sm:block' : ''}`}
          style={{ backgroundColor: colors[i % colors.length] }}
        />
      ))}
    </div>
  )
}

/** ไฟประดับเส้นเล็ก ๆ กระพริบ (คริสต์มาส = หลายสี) */
export function FairyLights({ className = '' }: { className?: string }) {
  const { christmas } = useSeason()
  const xmas = ['bg-holly', 'bg-butter', 'bg-sage', 'bg-dusty']
  return (
    <div aria-hidden="true" className={`pointer-events-none flex justify-around ${className}`}>
      {Array.from({ length: 14 }, (_, i) => (
        <span
          key={i}
          className={`size-1.5 animate-twinkle shadow-[0_0_8px_3px_rgb(243_207_142/0.6)] sm:size-2 ${
            christmas ? xmas[i % xmas.length] : 'bg-butter'
          } ${i % 2 ? 'hidden sm:block' : ''}`}
          style={{ animationDelay: `${(i % 4) * 0.7}s`, marginTop: i % 2 ? 6 : 0 }}
        />
      ))}
    </div>
  )
}

/** ต้นไม้ในกระถาง */
export function Plant({ small = false, className = '' }: { small?: boolean; className?: string }) {
  const s = small ? 'scale-75 origin-bottom' : ''
  return (
    <span aria-hidden="true" className={`flex flex-col items-center ${s} ${className}`}>
      <span className="relative h-6 w-9">
        <span className="absolute bottom-0 left-0 h-4 w-4 bg-sage" />
        <span className="absolute bottom-1 left-2.5 h-6 w-4 bg-mint-dark" />
        <span className="absolute right-0 bottom-0 h-5 w-4 bg-sage" />
      </span>
      <span className="h-1.5 w-8 bg-brick-dark" />
      <span className="h-4 w-6 bg-brick" />
    </span>
  )
}

/** หน้าต่างโค้ง ท้องฟ้าพาสเทล + ม่าน (คริสต์มาส = ฟ้ายามค่ำ หิมะเกาะขอบ) */
export function CozyWindow({ className = '' }: { className?: string }) {
  const { christmas } = useSeason()
  return (
    <div aria-hidden="true" className={className}>
      <div className="relative h-full w-full">
        <div className="px-arch h-full w-full bg-wood-light p-1.5">
          <div
            className={`px-arch relative h-full w-full overflow-hidden ${
              christmas
                ? 'bg-[linear-gradient(180deg,var(--color-night),#a9b4c8)]'
                : 'bg-[linear-gradient(180deg,var(--color-skysoft),#f2d7c4)]'
            }`}
          >
            {christmas ? (
              <>
                {/* เกล็ดหิมะนิ่ง ๆ + หิมะกองขอบล่าง */}
                {['18% 22%', '62% 16%', '34% 44%', '76% 52%', '22% 66%', '58% 74%'].map((pos) => {
                  const [l, t] = pos.split(' ')
                  return <span key={pos} className="absolute size-1 bg-snow" style={{ left: l, top: t }} />
                })}
                <span className="absolute inset-x-0 bottom-0 h-2 bg-snow" />
                <span className="absolute bottom-[calc(50%-0.5rem)] inset-x-0 h-1 bg-snow/90" />
              </>
            ) : (
              <>
                <span className="absolute top-[30%] left-[16%] h-2 w-8 bg-paper/90" />
                <span className="absolute top-[26%] left-[24%] h-2 w-4 bg-paper/90" />
                <span className="absolute top-[56%] right-[10%] h-2 w-6 bg-paper/80" />
              </>
            )}
            {/* กรอบหน้าต่าง */}
            <span className="absolute inset-y-0 left-1/2 w-1 -translate-x-1/2 bg-wood-light" />
            <span className="absolute inset-x-0 top-1/2 h-1 bg-wood-light" />
          </div>
        </div>
        {/* ม่าน */}
        <span className="absolute top-0 -left-3 h-[85%] w-5 bg-blush [clip-path:polygon(0_0,100%_0,100%_55%,40%_70%,60%_100%,0_100%)]" />
        <span className="absolute top-0 -right-3 h-[85%] w-5 bg-blush [clip-path:polygon(0_0,100%_0,100%_100%,40%_100%,60%_70%,0_55%)]" />
        <span className="absolute -inset-x-4 -top-1 h-2 bg-wood-dark" />
        {/* กระถางบนขอบหน้าต่าง */}
        <span className="absolute -bottom-1 left-1/2 -translate-x-1/2">
          <Plant small />
        </span>
      </div>
    </div>
  )
}

/** กรอบรูปติดผนัง */
export function Frame({ icon, className = '' }: { icon: IconName; className?: string }) {
  return (
    <div aria-hidden="true" className={`size-10 place-items-center bg-wood-light p-1 sm:size-12 ${className}`}>
      <span className="grid size-full place-items-center bg-paper text-roof">
        <PixelIcon name={icon} className="size-4 sm:size-5" />
      </span>
    </div>
  )
}
