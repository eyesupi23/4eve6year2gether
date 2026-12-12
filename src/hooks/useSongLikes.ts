import { useCallback, useEffect, useState } from 'react'
import { likesService } from '../services'

export function useSongLikes() {
  const [counts, setCounts] = useState<Record<string, number>>({})
  const [mine, setMine] = useState<Set<string>>(new Set())
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading')
  const [pending, setPending] = useState<Set<string>>(new Set())

  const load = useCallback(async () => {
    setStatus('loading')
    try {
      const [c, m] = await Promise.all([likesService.fetchCounts(), likesService.fetchMine()])
      setCounts(c)
      setMine(new Set(m))
      setStatus('ready')
    } catch {
      setStatus('error')
    }
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  /** อัปเดตหน้าจอทันที ถ้าบันทึกไม่สำเร็จค่อยย้อนกลับ */
  const toggle = useCallback(
    async (songId: string) => {
      if (pending.has(songId)) return
      const liked = !mine.has(songId)
      const apply = (on: boolean) => {
        setMine((s) => {
          const n = new Set(s)
          if (on) n.add(songId)
          else n.delete(songId)
          return n
        })
        setCounts((c) => ({ ...c, [songId]: Math.max(0, (c[songId] ?? 0) + (on ? 1 : -1)) }))
      }
      apply(liked)
      setPending((p) => new Set(p).add(songId))
      try {
        await likesService.setLiked(songId, liked)
      } catch {
        apply(!liked)
      } finally {
        setPending((p) => {
          const n = new Set(p)
          n.delete(songId)
          return n
        })
      }
    },
    [mine, pending],
  )

  return { counts, mine, status, pending, toggle, reload: load }
}
