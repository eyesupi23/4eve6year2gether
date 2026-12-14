import type { ItemName } from '../data/members'

export type Note = {
  id: string
  message: string
  createdAt: string
  /** สติกเกอร์กิมมิกที่แปะมุมกระดาษ [ซ้ายบน, ขวาล่าง] สูงสุด 2 */
  stickers?: ItemName[]
  /** ชื่อคนเขียน (ไม่บังคับ) */
  author?: string
}

/** ข้อมูลจากฟอร์มเขียนโน้ต */
export type NewNote = { message: string; stickers: ItemName[]; author: string }

export type NotesPage = { notes: Note[]; total: number; nextCursor: string | null }

export interface NotesService {
  /**
   * ดึงโน้ตทีละหน้า เรียงใหม่ล่าสุดก่อน (created_at desc, id desc)
   * cursor = ค่า nextCursor จากหน้าก่อน (ไม่ใส่ = หน้าแรก) / nextCursor = null แปลว่าหมดแล้ว
   */
  fetchPage(limit: number, cursor?: string | null): Promise<NotesPage>
  add(input: NewNote): Promise<Note>
}

export interface LikesService {
  /** จำนวนหัวใจของทุกเพลง key = song id */
  fetchCounts(): Promise<Record<string, number>>
  /** เพลงที่ผู้ใช้คนนี้กดหัวใจไว้ */
  fetchMine(): Promise<string[]>
  setLiked(songId: string, liked: boolean): Promise<void>
}

/** คำพูดสั้น ๆ ของเมมเบอร์ที่ลอยเป็น bubble ในหน้าแรก key = member id */
export type MemberQuotes = Record<string, string>

/**
 * ผลตรวจรหัสแก้ bubble
 * ok = ถูก, wrong_code = ผิด, too_many = ผิดบ่อยเกินไป (รอสักพัก), not_set = ยังไม่ได้ตั้งรหัสในฐานข้อมูล
 */
export type QuoteCodeStatus = 'ok' | 'wrong_code' | 'too_many' | 'not_set'

export interface QuotesService {
  fetchAll(): Promise<MemberQuotes>
  /** ตรวจรหัสก่อนเปิดหน้าแก้ข้อความ */
  verifyCode(code: string): Promise<QuoteCodeStatus>
  /** ข้อความว่าง = ลบ bubble ของคนนั้น / ฝั่ง server ตรวจรหัสซ้ำทุกครั้งที่บันทึก */
  set(memberId: string, message: string, code: string): Promise<QuoteCodeStatus>
}

/** อันดับเกม FEVE RUN */
export type RunScore = {
  id: string
  /** ชื่อที่คนเล่นกรอก */
  name: string
  /** ตัวละครที่ใช้วิ่ง (member id) */
  memberId: string
  score: number
  createdAt: string
}

export type NewRunScore = {
  name: string
  memberId: string
  score: number
  /** เวลาที่เล่น (วินาที) ไว้ให้ฝั่งเซิร์ฟเวอร์เช็กว่าคะแนนเป็นไปได้จริง */
  seconds: number
}

/** ส่งคะแนนแล้วชื่อซ้ำกับคนที่อยู่ในตารางอันดับ */
export class NameTakenError extends Error {
  constructor() {
    super('name_taken')
    this.name = 'NameTakenError'
  }
}

/** เทียบชื่อในตารางอันดับ: ไม่สนตัวพิมพ์เล็ก/ใหญ่ และช่องว่างหัวท้าย (ตรงกับ submit_run_score) */
export const sameRunName = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase()

export interface LeaderboardService {
  /** อันดับสูงสุด เรียงคะแนนมาก → น้อย (คะแนนเท่ากัน คนที่ทำได้ก่อนอยู่บน) */
  fetchTop(): Promise<RunScore[]>
  /** ส่งคะแนน: ไม่ติดอันดับ → { entry: null } / ชื่อซ้ำกับในอันดับ → throw NameTakenError */
  submit(input: NewRunScore): Promise<{ entry: RunScore | null; top: RunScore[] }>
}
