import { Link } from 'react-router-dom'
import { PixelIcon } from '../components/PixelIcon'

/** หน้าที่เห็นเมื่อเข้าห้องที่ล็อกอยู่ (ตั้งค่าที่ src/config/doors.ts) */
export default function LockedRoom({ backTo = '/', backLabel = 'กลับโถงบ้าน' }: { backTo?: string; backLabel?: string }) {
  return (
    <div className="sky-stars grid min-h-dvh place-items-center px-4 text-center">
      <div>
        <PixelIcon name="lock" className="mx-auto size-12 text-star" />
        <h1 className="mt-4 text-2xl font-bold">ห้องนี้ยังไม่เปิด</h1>
        <p className="mt-2 text-paper/80">รอติดตามกันอีกนิดนะ</p>
        <Link to={backTo} className="px-frame-flat mt-6 inline-flex min-h-11 items-center bg-mint px-4 font-semibold text-ink">
          {backLabel}
        </Link>
      </div>
    </div>
  )
}
