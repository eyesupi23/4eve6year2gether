import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <div className="sky-stars grid min-h-dvh place-items-center px-4 text-center">
      <div>
        <p className="font-pixel text-4xl text-star">404</p>
        <h1 className="mt-4 text-2xl font-bold">ไม่มีห้องนี้ในบ้าน</h1>
        <p className="mt-2 text-paper/80">ลองกลับไปเลือกประตูใหม่ที่โถงบ้าน</p>
        <Link to="/" className="px-frame-flat mt-6 inline-flex min-h-11 items-center bg-mint px-4 font-semibold text-ink">
          กลับโถงบ้าน
        </Link>
      </div>
    </div>
  )
}
