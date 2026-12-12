import type { LikesService } from '../types'
import { fakeLatency, readJson, writeJson } from './storage'

// เปลี่ยนเลขเวอร์ชันท้าย key = ล้างหัวใจจำลองที่เคยเก็บไว้ในเครื่องทุกคน แล้วเริ่มจาก seedCounts ใหม่
const COUNTS_KEY = 'mock:likeCounts:v3'
const MINE_KEY = 'mock:myLikes:v3'

/** เริ่มต้นทุกเพลง 0 หัวใจ */
const seedCounts: Record<string, number> = {}

export const localLikesService: LikesService = {
  async fetchCounts() {
    await fakeLatency()
    return readJson(COUNTS_KEY, seedCounts)
  },
  async fetchMine() {
    await fakeLatency(100)
    return readJson<string[]>(MINE_KEY, [])
  },
  async setLiked(songId, liked) {
    await fakeLatency(120)
    const mine = new Set(readJson<string[]>(MINE_KEY, []))
    if (mine.has(songId) === liked) return
    if (liked) mine.add(songId)
    else mine.delete(songId)
    const counts = { ...readJson(COUNTS_KEY, seedCounts) }
    counts[songId] = Math.max(0, (counts[songId] ?? 0) + (liked ? 1 : -1))
    writeJson(MINE_KEY, [...mine])
    writeJson(COUNTS_KEY, counts)
  },
}
