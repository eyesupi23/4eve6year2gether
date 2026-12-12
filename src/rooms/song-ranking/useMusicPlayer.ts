import { useCallback, useEffect, useRef, useState } from 'react'
import { STATE, loadYouTubeApi, type YTPlayer, hideCaptions } from '../../lib/youtube'

export type Playable = { id: string; title: string; videoId: string; start: number }

/**
 * ตัวเล่นเพลงของห้องเพลง: ใช้ตัวเล่น YouTube ตัวเดียวทั้งห้อง สลับเพลงด้วย loadVideoById
 * - queue = เพลงที่มีลิงก์ เรียงตามอันดับปัจจุบัน (เล่นจบ → เพลงถัดไปในคิว)
 * - คลิปที่เล่นไม่ได้ (ลบแล้ว / ปิดการฝัง) จะข้ามไปเพลงถัดไปเอง
 * - เบราว์เซอร์ไม่ยอมเล่นพร้อมเสียง → เล่นแบบปิดเสียงแล้วขึ้น needsTap ให้แตะเปิดเสียง
 */
export function useMusicPlayer(queue: Playable[]) {
  const hostRef = useRef<HTMLDivElement>(null)
  const playerRef = useRef<YTPlayer | null>(null)
  const readyRef = useRef(false)
  const pendingRef = useRef<string | null>(null)
  const queueRef = useRef(queue)
  queueRef.current = queue
  const currentRef = useRef<string | null>(null)
  const errorsRef = useRef(0)
  const [current, setCurrent] = useState<string | null>(null)
  const [playing, setPlaying] = useState(false)
  const [needsTap, setNeedsTap] = useState(false)
  const hasAny = queue.length > 0

  const load = useCallback((id: string) => {
    const song = queueRef.current.find((s) => s.id === id)
    if (!song) return
    currentRef.current = id
    setCurrent(id)
    const p = playerRef.current
    if (!p || !readyRef.current) {
      pendingRef.current = id
      return
    }
    p.loadVideoById({ videoId: song.videoId, startSeconds: song.start })
    // เล่นไม่ขึ้น (บล็อกเสียง) → ปิดเสียงแล้วเล่น ให้ผู้ใช้แตะเปิดเสียงเอง
    window.setTimeout(() => {
      const st = playerRef.current?.getPlayerState()
      if (playerRef.current && currentRef.current === id && st !== STATE.PLAYING && st !== STATE.BUFFERING) {
        playerRef.current.mute()
        playerRef.current.playVideo()
        setNeedsTap(true)
      }
    }, 1500)
  }, [])

  const next = useCallback(() => {
    const q = queueRef.current
    if (!q.length) return
    const i = q.findIndex((s) => s.id === currentRef.current)
    load(q[(i + 1) % q.length].id)
  }, [load])

  // สร้างตัวเล่นไว้ล่วงหน้า (ยังไม่เล่น) ให้พร้อมทันทีที่กดเข้าห้อง
  useEffect(() => {
    if (!hasAny) return
    let cancelled = false
    loadYouTubeApi().then((YT) => {
      if (cancelled || !hostRef.current) return
      const target = document.createElement('div')
      hostRef.current.appendChild(target)
      playerRef.current = new YT.Player(target, {
        host: 'https://www.youtube-nocookie.com',
        videoId: queueRef.current[0].videoId,
        width: '100%',
        height: '100%',
        playerVars: { autoplay: 0, controls: 0, disablekb: 1, fs: 0, rel: 0, iv_load_policy: 3, playsinline: 1, modestbranding: 1, cc_load_policy: 0 },
        events: {
          onReady: () => {
            readyRef.current = true
            if (pendingRef.current) {
              const id = pendingRef.current
              pendingRef.current = null
              load(id)
            }
          },
          onStateChange: (e) => {
            if (e.data === STATE.PLAYING) {
              hideCaptions(playerRef.current)
              errorsRef.current = 0
              setPlaying(true)
            } else if (e.data === STATE.PAUSED || e.data === STATE.CUED) {
              setPlaying(false)
            } else if (e.data === STATE.ENDED) {
              setPlaying(false)
              next()
            }
          },
          onError: () => {
            // คลิปนี้เล่นไม่ได้ → ข้าม (ถ้าเล่นไม่ได้ทุกเพลงก็หยุด ไม่วนไม่จบ)
            errorsRef.current++
            setPlaying(false)
            if (errorsRef.current < queueRef.current.length) next()
          },
        },
      })
    })
    return () => {
      cancelled = true
      playerRef.current?.destroy()
      playerRef.current = null
      readyRef.current = false
    }
  }, [hasAny, load, next])

  const play = useCallback(
    (id: string) => {
      if (id === currentRef.current && playerRef.current && readyRef.current) {
        if (playing) playerRef.current.pauseVideo()
        else playerRef.current.playVideo()
        return
      }
      load(id)
    },
    [load, playing],
  )

  const toggle = useCallback(() => {
    if (currentRef.current) play(currentRef.current)
    else if (queueRef.current[0]) load(queueRef.current[0].id)
  }, [play, load])

  const enableSound = useCallback(() => {
    playerRef.current?.unMute()
    playerRef.current?.playVideo()
    setNeedsTap(false)
  }, [])

  return { hostRef, current, playing, needsTap, play, toggle, next, enableSound, hasAny }
}
