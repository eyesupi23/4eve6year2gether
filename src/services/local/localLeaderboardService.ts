import { NameTakenError, sameRunName, type LeaderboardService, type RunScore } from '../types'
import { fakeLatency, readJson, writeJson } from './storage'
import { RUN_NAME_MAX_LENGTH, RUN_TOP_SIZE } from '../../config/site'

// v2: ล้างคะแนนทดสอบ
const KEY = 'mock:runScores:v2'

const sortTop = (list: RunScore[]) =>
  [...list].sort((a, b) => b.score - a.score || a.createdAt.localeCompare(b.createdAt)).slice(0, RUN_TOP_SIZE)

/**
 * ตัวจำลองสำหรับพัฒนา UI เก็บใน localStorage ของเครื่องตัวเองเท่านั้น
 * (ของจริงบน Supabase ทำงานแบบเดียวกัน: เก็บแค่ RUN_TOP_SIZE อันดับ ดู README)
 */
export const localLeaderboardService: LeaderboardService = {
  async fetchTop() {
    await fakeLatency()
    return sortTop(readJson<RunScore[]>(KEY, []))
  },
  async submit({ name, memberId, score }) {
    await fakeLatency()
    const top = sortTop(readJson<RunScore[]>(KEY, []))
    const lowest = top.length >= RUN_TOP_SIZE ? top[top.length - 1].score : -1
    const cleanName = name.trim().slice(0, RUN_NAME_MAX_LENGTH)
    if (!cleanName) return { entry: null, top }
    if (top.some((e) => sameRunName(e.name, cleanName))) throw new NameTakenError()
    if (score <= lowest) return { entry: null, top }
    const entry: RunScore = { id: crypto.randomUUID(), name: cleanName, memberId, score, createdAt: new Date().toISOString() }
    const next = sortTop([...top, entry])
    writeJson(KEY, next)
    return { entry: next.some((e) => e.id === entry.id) ? entry : null, top: next }
  },
}
