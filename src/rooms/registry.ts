import { lazy, type ComponentType, type LazyExoticComponent } from 'react'
import type { IconName } from '../components/PixelIcon'

export type RoomDefinition = {
  /** ใช้เป็น URL: /room/<slug> */
  slug: string
  /** ชื่อบนป้ายหน้าประตู (สั้น ๆ) */
  doorLabel: string
  title: string
  description: string
  doorColor: string
  emblem: IconName
  /** ตำแหน่งประตูในโถง: 'upper' = บนชั้นลอย, 'ground' = ชั้นล่าง (ซ้าย/ขวาของเตาผิง) */
  floor: 'upper' | 'ground'
  Component: LazyExoticComponent<ComponentType>
}

/**
 * เพิ่มห้องใหม่: สร้างโฟลเดอร์ใน src/rooms แล้วเพิ่ม object ที่นี่ 1 ชิ้น
 * ประตูในหน้าแรกและ route จะถูกสร้างให้อัตโนมัติ
 */
export const rooms: RoomDefinition[] = [
  {
    slug: 'debut',
    doorLabel: 'DAY ONE',
    title: 'DAY ONE',
    description: 'รูปจากวันแรกที่พวกเราได้เจอกัน',
    doorColor: '#d39a95',
    emblem: 'camera',
    floor: 'upper',
    Component: lazy(() => import('./debut-gallery/DebutGalleryRoom')),
  },
  {
    slug: 'board',
    doorLabel: 'ฟอร์อายถึงฟีฟ',
    title: 'ฟอร์อายถึงฟีฟ',
    description: 'เขียนโน้ตสั้น ๆ แปะไว้บนกระดาน กดที่โน้ตเพื่ออ่านเต็ม ๆ',
    doorColor: '#9fb592',
    emblem: 'note',
    floor: 'ground',
    Component: lazy(() => import('./message-board/MessageBoardRoom')),
  },
  {
    slug: 'songs',
    doorLabel: 'Music Room',
    title: 'Music Room',
    description: 'ห้องเก็บเสียงเพลงของ 4EVE',
    doorColor: '#9fb3c8',
    emblem: 'music',
    floor: 'ground',
    Component: lazy(() => import('./song-ranking/SongRankingRoom')),
  },
  {
    slug: 'trophy',
    doorLabel: 'TROPHY ROOM',
    title: 'TROPHY ROOM',
    description: 'ถ้วยรางวัลที่ 4EVE ได้รับ',
    doorColor: '#d6b56e',
    emblem: 'crown',
    floor: 'upper',
    Component: lazy(() => import('./trophy-room/TrophyRoom')),
  },
  {
    slug: 'game',
    doorLabel: 'GAME ROOM',
    title: 'GAME ROOM',
    description: 'เลือกประตูเกมที่อยากเล่น',
    doorColor: '#b8a8c8',
    emblem: 'game',
    floor: 'upper',
    Component: lazy(() => import('./game-room/GameRoom')),
  },
]

export const findRoom = (slug: string | undefined) => rooms.find((r) => r.slug === slug)
