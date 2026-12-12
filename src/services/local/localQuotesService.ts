import type { MemberQuotes, QuotesService } from '../types'
import { fakeLatency, readJson, writeJson } from './storage'
import { QUOTE_MAX_LENGTH } from '../../config/site'

// v2: ล้างข้อความตัวอย่างที่เคยบันทึกติดเครื่องไว้ตอน v1
const KEY = 'mock:memberQuotes:v2'

/** เริ่มต้นไม่มีคำพูด (ให้ศิลปินกดเขียนเอง) */
const seed: MemberQuotes = {}

/** ตัวจำลองสำหรับพัฒนา UI เก็บใน localStorage ของเครื่องตัวเองเท่านั้น */
export const localQuotesService: QuotesService = {
  async fetchAll() {
    await fakeLatency()
    return readJson(KEY, seed)
  },
  async set(memberId, message) {
    await fakeLatency()
    const quotes = { ...readJson(KEY, seed) }
    const text = message.trim().slice(0, QUOTE_MAX_LENGTH)
    if (text) quotes[memberId] = text
    else delete quotes[memberId]
    writeJson(KEY, quotes)
  },
}
