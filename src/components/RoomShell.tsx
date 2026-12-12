import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { PixelIcon } from './PixelIcon'
import { Garland } from './decor/Christmas'
import { useSeason } from '../theme/season'

type Props = {
  title: string
  description?: string
  /** ปุ่มหรือเครื่องมือของห้อง แสดงด้านขวาของหัวห้อง */
  actions?: ReactNode
  children: ReactNode
  /** สีพื้นของห้อง ใช้ class ของ Tailwind */
  floorClassName?: string
}

export function RoomShell({ title, description, actions, children, floorClassName = 'bg-sky' }: Props) {
  const { christmas } = useSeason()
  return (
    <div className={`min-h-dvh ${floorClassName}`}>
      <header className="sticky top-[env(safe-area-inset-top,0px)] z-20 border-b-4 border-ink bg-wood text-paper">
        <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-3">
          <Link
            to="/"
            className="inline-flex min-h-11 items-center gap-2 px-2 font-semibold hover:bg-white/10"
          >
            <PixelIcon name="back" className="size-4" />
            <span>กลับ</span>
          </Link>
        </div>
        {christmas && <Garland swags={10} className="absolute inset-x-0 top-full" />}
      </header>

      <main className="mx-auto max-w-6xl px-4 pt-8 pb-16">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-prose">
            <h1 className="text-3xl leading-tight font-bold sm:text-4xl">{title}</h1>
            {description && <p className="mt-2 text-paper/80">{description}</p>}
          </div>
          {actions && <div className="flex flex-wrap gap-3">{actions}</div>}
        </div>
        {children}
      </main>
    </div>
  )
}
