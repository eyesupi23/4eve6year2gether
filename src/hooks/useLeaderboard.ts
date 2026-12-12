import { useCallback, useEffect, useState } from 'react'
import { leaderboardService, type RunScore } from '../services'
import { NameTakenError, sameRunName } from '../services/types'
import { RUN_TOP_SIZE } from '../config/site'

/** ตารางอันดับเกม FEVE RUN */
export function useLeaderboard() {
  const [top, setTop] = useState<RunScore[]>([])
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading')

  const reload = useCallback(() => {
    setStatus('loading')
    leaderboardService
      .fetchTop()
      .then((t) => {
        setTop(t)
        setStatus('ready')
      })
      .catch(() => setStatus('error'))
  }, [])

  useEffect(reload, [reload])

  /** คะแนนนี้ติดอันดับไหม (ยังโหลดไม่เสร็จ = ถือว่าไม่ติด) */
  const qualifies = (score: number) =>
    status === 'ready' && score > 0 && (top.length < RUN_TOP_SIZE || score > top[top.length - 1].score)

  /** ส่งคะแนน คืนค่า entry ที่บันทึก (null = ไม่ติดอันดับ) โยน error ให้ฟอร์มแสดงผล */
  const submit = useCallback(async (input: Parameters<typeof leaderboardService.submit>[0]) => {
    try {
      const { entry, top: next } = await leaderboardService.submit(input)
      setTop(next)
      return entry
    } catch (e) {
      // ชื่อซ้ำ: ดึงอันดับล่าสุดมาให้เห็นว่าชื่อไหนมีแล้ว
      if (e instanceof NameTakenError) leaderboardService.fetchTop().then(setTop, () => {})
      throw e
    }
  }, [])

  /** ชื่อนี้มีใน 10 อันดับแล้วไหม */
  const nameTaken = (name: string) => name.trim() !== '' && top.some((e) => sameRunName(e.name, name))

  return { top, status, reload, qualifies, submit, nameTaken }
}
