import type { Note, NotesService } from '../types'
import { fakeLatency, readJson, writeJson } from './storage'
import { NOTE_STICKER_MAX } from '../../config/site'

// v2: ล้างโน้ตตัวอย่าง/ทดสอบที่เคยเก็บไว้ในเครื่อง
const KEY = 'mock:notes:v2'

/** เริ่มต้นกระดานว่าง */
const seed: Note[] = []

function all(): Note[] {
  return readJson<Note[]>(KEY, seed)
}

/** เรียงใหม่ล่าสุดก่อน (เวลาเท่ากันเรียงด้วย id) */
const newestFirst = (a: Note, b: Note) =>
  b.createdAt.localeCompare(a.createdAt) || b.id.localeCompare(a.id)

/** cursor = "createdAt|id" ของโน้ตใบสุดท้ายในหน้าก่อน */
const cursorOf = (n: Note) => `${n.createdAt}|${n.id}`

/** ตัวจำลองสำหรับพัฒนา UI เก็บใน localStorage ของเครื่องตัวเองเท่านั้น */
export const localNotesService: NotesService = {
  async fetchPage(limit, cursor) {
    await fakeLatency()
    const sorted = all().sort(newestFirst)
    const start = cursor ? sorted.findIndex((n) => cursorOf(n) === cursor) + 1 : 0
    const notes = sorted.slice(start, start + limit)
    const hasMore = start + limit < sorted.length
    return { notes, total: sorted.length, nextCursor: hasMore ? cursorOf(notes[notes.length - 1]) : null }
  },
  async add({ message, stickers, author }) {
    await fakeLatency()
    const name = author.trim()
    const note: Note = {
      id: crypto.randomUUID(),
      message: message.trim(),
      createdAt: new Date().toISOString(),
      ...(stickers.length > 0 && { stickers: stickers.slice(0, NOTE_STICKER_MAX) }),
      ...(name && { author: name }),
    }
    writeJson(KEY, [note, ...all()])
    return note
  },
}
