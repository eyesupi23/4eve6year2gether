import { useCallback, useEffect, useState } from 'react'
import { quotesService, type MemberQuotes } from '../services'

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

  /** บันทึกแล้วอัปเดตหน้าจอทันที โยน error กลับให้ฟอร์มแสดงผล */
  const save = useCallback(async (memberId: string, message: string) => {
    await quotesService.set(memberId, message)
    setQuotes((q) => {
      const next = { ...q }
      const text = message.trim()
      if (text) next[memberId] = text
      else delete next[memberId]
      return next
    })
  }, [])

  return { quotes, save }
}

