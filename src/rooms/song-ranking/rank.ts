import type { Song } from '../../data/songs'

export type RankedSong = Song & { likes: number; rank: number; releaseOrder: number }

/**
 * จัดอันดับเรียงเลขต่อกัน 1, 2, 3, … ไม่มีเลขซ้ำ
 * หัวใจมากกว่าอยู่ก่อน ถ้าหัวใจเท่ากันเพลงที่ปล่อยก่อนอยู่ก่อน
 */
export function rankSongs(songs: Song[], counts: Record<string, number>): RankedSong[] {
  const withLikes = songs.map((s, i) => ({ ...s, likes: counts[s.id] ?? 0, releaseOrder: i }))
  const sorted = [...withLikes].sort((a, b) => b.likes - a.likes || a.releaseOrder - b.releaseOrder)
  return sorted.map((s, i) => ({ ...s, rank: i + 1 }))
}
