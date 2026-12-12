import type { Note, NotesService } from '../types'
import type { ItemName } from '../../data/members'
import { AUTHOR_MAX_LENGTH, NOTE_MAX_LENGTH, NOTE_STICKER_MAX } from '../../config/site'
import { rest } from './client'

type Row = { id: string; message: string; author: string | null; stickers: ItemName[] | null; created_at: string }

const toNote = (r: Row): Note => ({
  id: r.id,
  message: r.message,
  createdAt: r.created_at,
  ...(r.stickers?.length && { stickers: r.stickers }),
  ...(r.author && { author: r.author }),
})

async function countNotes() {
  const { res } = await rest<Row[]>('notes?select=id&limit=1', { prefer: 'count=exact' })
  return Number(res.headers.get('content-range')?.split('/')[1] ?? 0)
}

/** cursor = "createdAt|id" ของโน้ตใบสุดท้ายในหน้าก่อน */
const cursorOf = (n: Note) => `${n.createdAt}|${n.id}`

export const supabaseNotesService: NotesService = {
  async fetchPage(limit, cursor) {
    const params = new URLSearchParams({
      select: 'id,message,author,stickers,created_at',
      order: 'created_at.desc,id.desc',
      limit: String(limit),
    })
    if (cursor) {
      const [at, id] = cursor.split('|')
      params.set('or', `(created_at.lt."${at}",and(created_at.eq."${at}",id.lt.${id}))`)
    }
    // จำนวนโน้ตทั้งหมด: นับจาก header Content-Range (0-23/123) แบบไม่ใส่ตัวกรอง cursor
    const [{ data }, total] = await Promise.all([rest<Row[]>(`notes?${params}`), countNotes()])
    const notes = data.map(toNote)
    return { notes, total, nextCursor: notes.length === limit ? cursorOf(notes[notes.length - 1]) : null }
  },
  async add({ message, stickers, author }) {
    const { data } = await rest<Row[]>('notes?select=id,message,author,stickers,created_at', {
      method: 'POST',
      prefer: 'return=representation',
      body: {
        message: message.trim().slice(0, NOTE_MAX_LENGTH),
        author: author.trim().slice(0, AUTHOR_MAX_LENGTH) || null,
        stickers: stickers.length ? stickers.slice(0, NOTE_STICKER_MAX) : null,
      },
    })
    return toNote(data[0])
  },
}
