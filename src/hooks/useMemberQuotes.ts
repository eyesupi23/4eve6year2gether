import { useCallback, useEffect, useState } from 'react'
import { quotesService, type MemberQuotes, type QuoteCodeStatus } from '../services'

/** บันทึกไม่ผ่านเพราะรหัส (ฟอร์มใช้แยกจาก error เครือข่าย) */
export class QuoteCodeError extends Error {
  constructor(public status: Exclude<QuoteCodeStatus, 'ok'>) {
    super(status)
  }
}

/** คำพูดใน bubble ของเมมเบอร์ทุกคน */
export function useMemberQuotes() {
  const [quotes, setQuotes] = useState<MemberQuotes>({})

  useEffect(() => {
    let alive = true
    quotesService
      .fetchAll()
      .then((q) => alive && setQuotes(q))
      .catch(() => {})
    return () => {
      alive = false
    }
  }, [])

  /** บันทึกแล้วอัปเดตหน้าจอทันที โยน error กลับให้ฟอร์มแสดงผล (รหัสไม่ผ่าน = QuoteCodeError) */
  const save = useCallback(async (memberId: string, message: string, code: string) => {
    const status = await quotesService.set(memberId, message, code)
    if (status !== 'ok') throw new QuoteCodeError(status)
    setQuotes((q) => {
      const next = { ...q }
      const text = message.trim()
      if (text) next[memberId] = text
      else delete next[memberId]
      return next
    })
  }, [])

  return { quotes, save, verifyCode: quotesService.verifyCode }
}
