/**
 * ตัวช่วย YouTube ใช้ร่วมกันทั้งเว็บ (ห้อง gallery และห้องเพลง)
 */

/** ดึง id จากลิงก์ YouTube ทุกรูปแบบ (watch?v= / youtu.be / shorts / embed / live) หรือรับ id ตรง ๆ */
export function parseYoutube(input?: string): { id?: string; t?: number } {
  if (!input) return {}
  const raw = input.trim()
  if (/^[\w-]{11}$/.test(raw)) return { id: raw }
  try {
    const url = new URL(raw.startsWith('http') ? raw : `https://${raw}`)
    const id =
      url.searchParams.get('v') ??
      (url.hostname.includes('youtu.be') ? url.pathname.slice(1) : url.pathname.match(/\/(?:shorts|embed|live)\/([\w-]{11})/)?.[1])
    const t = url.searchParams.get('t') ?? url.searchParams.get('start')
    return { id: id?.slice(0, 11) || undefined, t: t ? toSeconds(t) : undefined }
  } catch {
    return {}
  }
}

/** '1:30' / '1:02:15' / '90' / '1m30s' / 90 → วินาที */
export function toSeconds(v?: string | number): number | undefined {
  if (v === undefined || v === '') return undefined
  if (typeof v === 'number') return Math.max(0, Math.floor(v))
  const s = v.trim()
  if (/^\d+(:\d{1,2}){1,2}$/.test(s)) return s.split(':').reduce((acc, n) => acc * 60 + Number(n), 0)
  const hms = s.match(/^(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s?)?$/)
  if (hms && hms[0]) return Number(hms[1] ?? 0) * 3600 + Number(hms[2] ?? 0) * 60 + Number(hms[3] ?? 0)
  return undefined
}

/* ---------- YouTube IFrame API (โหลดสคริปต์ครั้งเดียว) ---------- */

export type YTPlayer = {
  playVideo(): void
  pauseVideo(): void
  loadVideoById(opts: { videoId: string; startSeconds?: number; endSeconds?: number }): void
  cueVideoById(opts: { videoId: string; startSeconds?: number; endSeconds?: number }): void
  seekTo(seconds: number, allowSeekAhead: boolean): void
  mute(): void
  unMute(): void
  getPlayerState(): number
  destroy(): void
}
export type YTNamespace = {
  Player: new (
    el: HTMLElement,
    opts: {
      host?: string
      videoId: string
      width?: string
      height?: string
      playerVars?: Record<string, string | number>
      events?: {
        onReady?: () => void
        onStateChange?: (e: { data: number }) => void
        /** คลิปเล่นไม่ได้ (ลบแล้ว / เจ้าของปิดการฝัง ฯลฯ) */
        onError?: (e: { data: number }) => void
      }
    },
  ) => YTPlayer
}
declare global {
  interface Window {
    YT?: YTNamespace
    onYouTubeIframeAPIReady?: () => void
  }
}

let apiPromise: Promise<YTNamespace> | null = null
export function loadYouTubeApi(): Promise<YTNamespace> {
  if (window.YT?.Player) return Promise.resolve(window.YT)
  apiPromise ??= new Promise((resolve) => {
    const prev = window.onYouTubeIframeAPIReady
    window.onYouTubeIframeAPIReady = () => {
      prev?.()
      resolve(window.YT!)
    }
    const s = document.createElement('script')
    s.src = 'https://www.youtube.com/iframe_api'
    s.async = true
    document.head.appendChild(s)
  })
  return apiPromise
}

/**
 * ปิดคำบรรยาย (CC) ของตัวเล่น
 * playerVars cc_load_policy: 0 อย่างเดียวไม่พอ: ถ้าบัญชี YouTube ของคนดูเปิด CC ไว้ หรือคลิปตั้งให้ขึ้นเอง ก็ยังขึ้น
 * ต้องถอดโมดูลคำบรรยายออกทุกครั้งที่คลิปเริ่มเล่น (เปลี่ยนเพลง / โหลดคลิปใหม่ โมดูลจะกลับมา)
 */
export function hideCaptions(p: YTPlayer | null | undefined) {
  // unloadModule ไม่มีในเอกสารทางการ (จึงไม่อยู่ใน YTPlayer) แต่ใช้ได้จริง
  const player = p as (YTPlayer & { unloadModule?: (name: string) => void }) | null | undefined
  try {
    player?.unloadModule?.('captions')
    player?.unloadModule?.('cc')
  } catch {
    // ตัวเล่นยังไม่พร้อม: ไม่เป็นไร รอบ PLAYING ถัดไปจะเรียกอีก
  }
}

export const STATE = { ENDED: 0, PLAYING: 1, PAUSED: 2, BUFFERING: 3, CUED: 5 }
