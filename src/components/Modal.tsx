import { useEffect, useRef, type ReactNode } from 'react'
import { PixelIcon } from './PixelIcon'

type Props = {
  open: boolean
  onClose: () => void
  title: string
  children: ReactNode
  /** ใช้ปุ่มลูกศรซ้าย/ขวา เช่น ในแกลเลอรี */
  onKeyNav?: (dir: -1 | 1) => void
  size?: 'sm' | 'lg'
  className?: string
}

export function Modal({ open, onClose, title, children, onKeyNav, size = 'sm', className = '' }: Props) {
  const ref = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    if (open && !dialog.open) dialog.showModal()
    if (!open && dialog.open) dialog.close()
  }, [open])

  useEffect(() => {
    if (!open || !onKeyNav) return
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') onKeyNav(-1)
      if (e.key === 'ArrowRight') onKeyNav(1)
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [open, onKeyNav])

  return (
    <dialog
      ref={ref}
      onClose={(e) => e.target === e.currentTarget && onClose()}
      onClick={(e) => e.target === ref.current && onClose()}
      aria-label={title}
      className={`px-frame m-auto w-[calc(100%-2rem)] bg-paper p-0 text-ink backdrop:bg-sky-deep/80 ${
        size === 'lg' ? 'max-w-3xl' : 'max-w-md'
      } ${className}`}
    >
      <div className="flex items-center justify-between gap-4 bg-ink px-4 py-3 text-paper">
        <h2 className="text-lg font-bold">{title}</h2>
        <button
          type="button"
          onClick={onClose}
          className="grid size-9 place-items-center hover:bg-white/10"
          aria-label="ปิดหน้าต่าง"
        >
          <PixelIcon name="close" className="size-4" />
        </button>
      </div>
      <div className="p-5">{children}</div>
    </dialog>
  )
}
