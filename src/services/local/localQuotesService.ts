import type { MemberQuotes, QuotesService } from '../types'
import { fakeLatency, readJson, writeJson } from './storage'
import { QUOTE_MAX_LENGTH } from '../../config/site'

// v2: ล้างข้อความตัวอย่างที่เคยบันทึกติดเครื่องไว้ตอน v1
const KEY = 'mock:memberQuotes:v2'

/** เริ่มต้นไม่มีคำพูด (ให้ศิลปินกดเขียนเอง) */
const seed: MemberQuotes = {}

/**
 * รหัสจำลองไว้ทดสอบ UI เท่านั้น (ใช้ตอนไม่ได้ต่อ Supabase)
 * รหัสจริงตั้งในฐานข้อมูล ดู supabase/schema.sql หัวข้อ 3
 */
const MOCK_CODE = '1234'

/** ตัวจำลองสำหรับพัฒนา UI เก็บใน localStorage ของเครื่องตัวเองเท่านั้น */
export const localQuotesService: QuotesService = {
  async fetchAll() {
    await fakeLatency()
    return readJson(KEY, seed)
  },
  async verifyCode(code) {
    await fakeLatency()
    return code === MOCK_CODE ? 'ok' : 'wrong_code'
  },
  async set(memberId, message, code) {
    await fakeLatency()
    if (code !== MOCK_CODE) return 'wrong_code'
    const quotes = { ...readJson(KEY, seed) }
    const text = message.trim().slice(0, QUOTE_MAX_LENGTH)
    if (text) quotes[memberId] = text
    else delete quotes[memberId]
    writeJson(KEY, quotes)
    return 'ok'
  },
}
