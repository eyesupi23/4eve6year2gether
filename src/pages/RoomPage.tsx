import { Suspense } from 'react'
import { useParams } from 'react-router-dom'
import { findRoom } from '../rooms/registry'
import NotFound from './NotFound'
import LockedRoom from './LockedRoom'
import { isLocked } from '../config/doors'

export default function RoomPage() {
  const { slug } = useParams()
  const room = findRoom(slug)
  if (!room) return <NotFound />
  if (isLocked(room.slug)) return <LockedRoom />
  const { Component } = room
  return (
    <Suspense
      fallback={
        <div className="grid min-h-dvh place-items-center bg-sky">
          <p className="font-semibold text-paper/80">กำลังเปิดประตู…</p>
        </div>
      }
    >
      <Component />
    </Suspense>
  )
}
