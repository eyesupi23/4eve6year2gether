import type { CSSProperties } from 'react'

/**
 * ไอคอนจากไฟล์ .svg ใน public/icon/ ใช้สีตามตัวหนังสือ (currentColor)
 * เช่น <SvgIcon src="/icon/edit.svg" className="size-4" />
 */
export function SvgIcon({ src, className = 'size-4' }: { src: string; className?: string }) {
  const mask = `url(${src}) center / contain no-repeat`
  const style: CSSProperties = { mask, WebkitMask: mask }
  return <span aria-hidden="true" className={`inline-block shrink-0 bg-current ${className}`} style={style} />
}
