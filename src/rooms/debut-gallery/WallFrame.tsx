import { useState, type CSSProperties } from 'react'
import type { GalleryPhoto } from '../../data/debutGallery'

/** สไตล์กรอบรูปแบบบ้าน ๆ หมุนเวียนกันไป */
const frameStyles = [
  { frame: 'var(--color-wood-dark)', mat: 'var(--color-paper)', pad: 'p-2 sm:p-2.5', matPad: 'p-2 sm:p-3' },
  { frame: '#c9a86a', mat: null, pad: 'p-1.5 sm:p-2', matPad: '' },
  { frame: 'var(--color-paper)', mat: '#efe4cf', pad: 'p-1.5 sm:p-2', matPad: 'p-1.5 sm:p-2' },
  { frame: 'var(--color-wood)', mat: null, pad: 'p-2 sm:p-2.5', matPad: '' },
  { frame: 'var(--color-wood-light)', mat: 'var(--color-paper)', pad: 'p-1.5 sm:p-2', matPad: 'p-2 sm:p-2.5' },
]
const tilts = [-1.2, 0.8, -0.4, 1.2, -0.8, 0.5]

type Props = {
  photo: GalleryPhoto
  index: number
  /** แสดงป้ายชื่อใต้กรอบ */
  plaque?: boolean
  /** ขนาดขอบกรอบเท่ากันทุกรูป (ใช้กับรูปเมมเบอร์ ให้รูปข้างในใหญ่เท่ากัน) */
  uniform?: boolean
  className?: string
  style?: CSSProperties
  /** กดที่รูปเพื่อเปิดดูรูปใหญ่ (ใส่แล้วกรอบจะกลายเป็นปุ่ม) */
  onOpen?: () => void
}

/** กรอบรูปติดผนัง แสดงรูปเต็ม ไม่ครอป */
export function WallFrame({ photo, index, plaque = false, uniform = false, className = '', style, onOpen }: Props) {
  const base = frameStyles[index % frameStyles.length]
  const f = uniform
    ? { ...base, pad: 'p-1.5 sm:p-2', matPad: 'p-1.5 sm:p-2', mat: base.mat ?? 'var(--color-paper)' }
    : base
  const [ratio, setRatio] = useState(photo.w && photo.h ? photo.w / photo.h : 1)

  const Root = onOpen ? 'button' : 'div'
  return (
    <Root
      {...(onOpen ? { type: 'button' as const, onClick: onOpen, 'aria-label': `ดูรูปใหญ่: ${photo.caption ?? photo.alt}` } : {})}
      className={`flex flex-col items-center ${onOpen ? 'cursor-zoom-in transition-transform hover:-translate-y-1' : ''} ${className}`}
      style={style}
    >
      {/* ตะปู */}
      <span aria-hidden="true" className="mb-1 size-2 bg-wood-dark/80" />
      <span
        className={`block w-full ${f.pad} shadow-[4px_7px_0_0_rgb(74_53_48/0.28)]`}
        style={{ backgroundColor: f.frame, rotate: `${tilts[index % tilts.length]}deg` }}
      >
        <span className={`block ${f.matPad}`} style={f.mat ? { backgroundColor: f.mat } : undefined}>
          <img
            src={photo.src}
            alt={photo.alt}
            width={photo.w}
            height={photo.h}
            loading="lazy"
            decoding="async"
            onLoad={(e) => {
              const img = e.currentTarget
              if (!photo.w && img.naturalWidth) setRatio(img.naturalWidth / img.naturalHeight)
            }}
            className="block h-auto w-full bg-ink/10 [image-rendering:auto]"
            style={{ aspectRatio: ratio }}
          />
        </span>
      </span>
      {plaque && photo.caption && (
        <span className="mt-2 max-w-full truncate rounded-[2px] bg-paper/90 px-2 text-xs font-semibold text-ink shadow-[1px_1px_0_0_rgb(74_53_48/0.25)] sm:text-sm">
          {photo.caption}
        </span>
      )}
    </Root>
  )
}

/** อัตราส่วนกว้าง/สูงของรูป (ใช้จัดแถวบนผนัง) */
export const ratioOf = (p: GalleryPhoto) => (p.w && p.h ? p.w / p.h : 1)
