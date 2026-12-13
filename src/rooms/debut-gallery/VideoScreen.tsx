import { useEffect, useImperativeHandle, useRef, useState, type Ref } from 'react'
import { PixelIcon } from '../../components/PixelIcon'
import { debutVideo } from '../../data/debutGallery'
import { STATE, loadYouTubeApi, parseYoutube, toSeconds, type YTPlayer, hideCaptions } from '../../lib/youtube'

const yt = parseYoutube(debutVideo.youtube)
const youtubeId = yt.id
const startAt = toSeconds(debutVideo.start) ?? yt.t ?? 0
const endAt = toSeconds(debutVideo.end)
const mp4 = !youtubeId ? debutVideo.src : undefined

/** มีคลิปให้เล่นไหม (ใช้ตัดสินว่าจะขึ้นหน้าต่าง "เริ่มเยี่ยมชม" หรือไม่) */
export const hasDebutVideo = Boolean(youtubeId || mp4)

/* ---------- จอวิดีโอ ---------- */

export type VideoScreenHandle = {
  /** เรียกตรง ๆ จากปุ่ม "เริ่มเยี่ยมชม" (ต้องอยู่ในจังหวะที่ผู้ใช้กด เบราว์เซอร์ถึงยอมให้เล่นพร้อมเสียง) */
  start(): void
}

/**
 * จอวิดีโอในกรอบไม้ติดผนัง
 * - ดูได้อย่างเดียว: ไม่มีปุ่มควบคุม กดที่คลิปไม่ได้
 * - เริ่มที่เวลา start และพอจบ (หรือถึง end) จะวนกลับไปเล่นที่ start ใหม่
 * - ออกจากห้องแล้วเข้าใหม่ = เริ่มใหม่
 */
export function VideoScreen({ ref }: { ref?: Ref<VideoScreenHandle> }) {
  const { title, poster } = debutVideo
  const hostRef = useRef<HTMLDivElement>(null)
  const playerRef = useRef<YTPlayer | null>(null)
  const readyRef = useRef(false)
  const wantPlayRef = useRef(false)
  /** เริ่มเล่นจาก 0 แล้ว แต่ยังไม่ได้กระโดดไปที่ startAt */
  const seekPendingRef = useRef(false)
  const videoRef = useRef<HTMLVideoElement>(null)
  const [started, setStarted] = useState(false)
  /** คลิปเล่นอยู่ที่ช่วงที่ตั้งไว้แล้ว (ก่อนหน้านั้นยังโชว์รูปปก) */
  const [onAir, setOnAir] = useState(false)
  /** เบราว์เซอร์ไม่ยอมเล่นพร้อมเสียง → เล่นแบบปิดเสียงไปก่อน แล้วให้แตะเพื่อเปิดเสียง */
  const [needsTapForSound, setNeedsTapForSound] = useState(false)

  function playFromStart() {
    const p = playerRef.current
    if (!p) return
    // คลิปยาวที่เริ่มกลางคลิป (เช่น 53:53) ถ้าสั่งเล่นตรงจุดนั้นเลย YouTube มักไม่เริ่มเล่นในจังหวะที่ผู้ใช้กด
    // → โดนสลับเป็นปิดเสียงแล้วต้องแตะอีกครั้ง
    // จึงเริ่มเล่นจากต้นคลิปก่อน (ได้สิทธิ์เล่นพร้อมเสียง) พอเล่นแล้วค่อยกระโดดไป startAt (ดู onStateChange)
    // ระหว่างนี้ยังโชว์รูปปกบังไว้ จะไม่เห็นต้นคลิป
    seekPendingRef.current = startAt > 0
    p.playVideo()
    // ถ้าเล่นไม่ขึ้น (เบราว์เซอร์บล็อกเสียง) → ปิดเสียงแล้วเล่น และขึ้นปุ่มให้แตะเปิดเสียง
    window.setTimeout(() => {
      const state = playerRef.current?.getPlayerState()
      if (playerRef.current && state !== STATE.PLAYING && state !== STATE.BUFFERING) {
        playerRef.current.mute()
        playerRef.current.playVideo()
        setNeedsTapForSound(true)
      }
    }, 1500)
  }

  // เตรียมตัวเล่น YouTube ไว้ล่วงหน้า (ยังไม่เล่น) ให้พร้อมทันทีที่กดเริ่ม
  useEffect(() => {
    if (!youtubeId) return
    let cancelled = false
    loadYouTubeApi().then((YT) => {
      if (cancelled || !hostRef.current) return
      const target = document.createElement('div')
      hostRef.current.appendChild(target)
      playerRef.current = new YT.Player(target, {
        host: 'https://www.youtube-nocookie.com',
        videoId: youtubeId,
        width: '100%',
        height: '100%',
        playerVars: {
          ...(endAt ? { end: endAt } : {}),
          autoplay: 0,
          controls: 0,
          disablekb: 1,
          fs: 0,
          rel: 0,
          iv_load_policy: 3,
          playsinline: 1,
          modestbranding: 1,
          cc_load_policy: 0,
        },
        events: {
          onReady: () => {
            readyRef.current = true
            if (wantPlayRef.current) playFromStart()
          },
          onStateChange: (e) => {
            if (e.data === STATE.PLAYING) {
              hideCaptions(playerRef.current)
              if (seekPendingRef.current) {
                seekPendingRef.current = false
                playerRef.current?.seekTo(startAt, true)
              } else setOnAir(true)
            }
            // จบ (หรือถึงเวลา end) → วนกลับไปที่ start
            if (e.data === STATE.ENDED) {
              playerRef.current?.seekTo(startAt, true)
              playerRef.current?.playVideo()
            }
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
  }, [])

  useImperativeHandle(ref, () => ({
    start() {
      setStarted(true)
      if (youtubeId) {
        wantPlayRef.current = true
        if (readyRef.current) playFromStart()
      } else if (videoRef.current) {
        const v = videoRef.current
        v.currentTime = startAt
        v.play().catch(() => {
          v.muted = true
          void v.play()
          setNeedsTapForSound(true)
        })
      }
    },
  }))

  function enableSound() {
    if (youtubeId) {
      playerRef.current?.unMute()
      playerRef.current?.playVideo()
    } else if (videoRef.current) {
      videoRef.current.muted = false
      void videoRef.current.play()
    }
    setNeedsTapForSound(false)
  }

  let screen
  if (youtubeId) {
    screen = (
      <>
        {/* ตัวเล่น YouTube (ปิดปุ่มควบคุมทั้งหมด) */}
        <div ref={hostRef} className="absolute inset-0 [&_iframe]:block [&_iframe]:size-full" />
        {/* แผ่นใสบังไว้ กดหรือชี้เมาส์ที่คลิปไม่ได้ (ดูได้อย่างเดียว) */}
        <div aria-hidden="true" className="absolute inset-0" />
        {/* ก่อนเริ่ม: รูปปกคลิป */}
        {(!started || !onAir) && (
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-ink bg-cover bg-center"
            style={{ backgroundImage: `url(${poster ?? `https://i.ytimg.com/vi/${youtubeId}/hqdefault.jpg`})` }}
          />
        )}
      </>
    )
  } else if (mp4) {
    screen = (
      <>
        <video
          ref={videoRef}
          src={mp4}
          poster={poster}
          playsInline
          preload="metadata"
          onTimeUpdate={(e) => {
            if (endAt && e.currentTarget.currentTime >= endAt) e.currentTarget.currentTime = startAt
          }}
          onEnded={(e) => {
            e.currentTarget.currentTime = startAt
            void e.currentTarget.play()
          }}
          className="absolute inset-0 size-full bg-ink object-contain"
          aria-label={title}
        />
        <div aria-hidden="true" className="absolute inset-0" />
      </>
    )
  } else {
    screen = (
      <div className="absolute inset-0 grid place-items-center bg-[#3d3132] text-center text-paper">
        <div>
          <PixelIcon name="camera" className="mx-auto size-10 text-glow sm:size-12" />
          <p className="mt-3 font-pixel text-[10px] tracking-wide text-glow sm:text-xs">COMING SOON</p>
          <p className="mt-2 text-sm text-paper/70 sm:text-base">คลิปวันเดบิวต์กำลังจะมาเร็ว ๆ นี้</p>
        </div>
        {/* เส้นสแกนจอเก่า ๆ */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[repeating-linear-gradient(0deg,rgb(255_255_255/0.04)_0_2px,transparent_2px_5px)]"
        />
      </div>
    )
  }

  return (
    <figure className="mx-auto w-full max-w-2xl">
      <div className="relative bg-wood-dark p-2.5 shadow-[6px_10px_0_0_rgb(74_53_48/0.3)] sm:p-3.5">
        <div className="bg-wood p-1.5">
          <div className="relative aspect-video overflow-hidden bg-ink">
            {screen}
            {needsTapForSound && (
              <button
                type="button"
                onClick={enableSound}
                className="px-frame-flat absolute right-3 bottom-3 inline-flex min-h-10 items-center gap-2 bg-paper px-3 text-sm font-semibold text-ink"
              >
                <PixelIcon name="music" className="size-4 text-roof" /> แตะเพื่อเปิดเสียง
              </button>
            )}
          </div>
        </div>
      </div>
      <figcaption className="mt-3 text-center">
        <span className="inline-block rounded-[2px] bg-paper/90 px-3 py-0.5 text-sm font-semibold sm:text-base">{title}</span>
      </figcaption>
    </figure>
  )
}
