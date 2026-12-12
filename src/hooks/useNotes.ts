import { useCallback, useEffect, useRef, useState } from 'react'
import { notesService, type NewNote, type Note } from '../services'
import { NOTES_PAGE_SIZE } from '../config/site'

type State = {
  status: 'loading' | 'ready' | 'error'
  notes: Note[]
  total: number
  nextCursor: string | null
  loadingMore: boolean
  /** โหลดหน้าถัดไปไม่สำเร็จ (หน้าที่โหลดแล้วยังอยู่) */
  moreError: boolean
}

const initial: State = { status: 'loading', notes: [], total: 0, nextCursor: null, loadingMore: false, moreError: false }

/** โน้ตบนกระดาน เรียงใหม่ล่าสุดก่อน โหลดทีละหน้า */
export function useNotes(pageSize = NOTES_PAGE_SIZE) {
  const [state, setState] = useState<State>(initial)
  /** id ของโน้ตที่เพิ่งแปะ ใช้เล่นแอนิเมชันเด้ง */
  const [freshId, setFreshId] = useState<string | null>(null)
  /** กันโหลดหน้าถัดไปซ้อนกัน */
  const busy = useRef(false)

  const reload = useCallback(async () => {
    setState({ ...initial })
    try {
      const page = await notesService.fetchPage(pageSize)
      setState({ ...initial, status: 'ready', notes: page.notes, total: page.total, nextCursor: page.nextCursor })
    } catch {
      setState((s) => ({ ...s, status: 'error' }))
    }
  }, [pageSize])

  useEffect(() => {
    void reload()
  }, [reload])

  const loadMore = useCallback(async () => {
    const cursor = state.nextCursor
    if (!cursor || busy.current) return
    busy.current = true
    setState((s) => ({ ...s, loadingMore: true, moreError: false }))
    try {
      const page = await notesService.fetchPage(pageSize, cursor)
      setState((s) => {
        const seen = new Set(s.notes.map((n) => n.id))
        return {
          ...s,
          notes: [...s.notes, ...page.notes.filter((n) => !seen.has(n.id))],
          total: page.total,
          nextCursor: page.nextCursor,
          loadingMore: false,
        }
      })
    } catch {
      setState((s) => ({ ...s, loadingMore: false, moreError: true }))
    } finally {
      busy.current = false
    }
  }, [state.nextCursor, pageSize])

  /** แปะโน้ตใหม่ไว้บนสุดของกระดานทันที โยน error กลับให้ฟอร์มแสดงผล */
  const add = useCallback(async (input: NewNote) => {
    const note = await notesService.add(input)
    setFreshId(note.id)
    setState((s) => ({ ...s, status: 'ready', notes: [note, ...s.notes], total: s.total + 1 }))
  }, [])

  return { ...state, hasMore: state.nextCursor !== null, freshId, reload, loadMore, add }
}
