import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { PixelIcon } from '../../components/PixelIcon'
import { PixelMember } from '../../components/PixelMember'
import { Modal } from '../../components/Modal'
import { Plant } from '../../components/decor/Decor'
import { ChristmasTree, Holly } from '../../components/decor/Christmas'
import { closingBoard, conPhotos, portraitRows, wallPhotos } from '../../data/debutGallery'
import { members } from '../../data/members'
import { useSeason } from '../../theme/season'
import { VideoScreen, hasDebutVideo, type VideoScreenHandle } from './VideoScreen'
import { EntryGate } from './EntryGate'
import { WallFrame } from './WallFrame'
import { buildCorridor, type PlacedColumn } from './corridorLayout'

/**
 * ห้องวันเดบิวต์แบบ "ทางเดินยาว": เดินจากซ้ายไปขวา ชมรูปที่แขวนเต็มผนัง
 * - กด/ค้างปุ่ม ← → บนจอ หรือปุ่มลูกศรบนคีย์บอร์ด (แตะครั้งเดียว = ก้าวไปทีละช่วง, ค้าง = เดินต่อเนื่อง)
 * - มือถือปัดซ้าย/ขวาได้ด้วย, เดสก์ท็อปหมุนล้อเมาส์ได้
 * - เมมเบอร์ 7 คนเดินตามไปด้วยตลอดทาง
 */

const portraits = portraitRows.flat()
const sections = [
  { key: 'con', title: 'ONE DAY', subtitle: 'รูปคอนเสิร์ต', photos: conPhotos, startIndex: portraits.length, row: true },
  { key: 'day', title: 'BETTER TOGETHER', subtitle: 'รูปวันเดบิวต์', photos: wallPhotos, startIndex: portraits.length + conPhotos.length },
]

const hasBoard = closingBoard.message.trim() !== ''

const FLAGS = ['var(--color-blush)', 'var(--color-butter)', 'var(--color-sage)', 'var(--color-dusty)']
const XMAS_FLAGS = ['var(--color-holly)', 'var(--color-snow)', 'var(--color-pine)', 'var(--color-butter)']

type Dims = { viewW: number; viewH: number; wallH: number; floorH: number; wainH: number; topH: number }

function measure(el: HTMLElement): Dims {
  const viewW = el.clientWidth
  const viewH = el.clientHeight
  // จอเตี้ย (มือถือแนวนอน): ย่อพื้น ผนังไม้ และธงลง ให้เหลือที่แขวนรูปมากที่สุด
  const short = viewH < 420
  const floorH = Math.round(short ? Math.min(90, Math.max(58, viewH * 0.24)) : Math.min(150, Math.max(100, viewH * 0.19)))
  const wainH = short ? 10 : viewH < 640 ? 22 : 34
  const topH = short ? 34 : viewH < 640 ? 40 : 52
  // ห้ามบังคับขั้นต่ำเกินที่มีจริง ไม่งั้นรูปจะล้นลงพื้น
  const wallH = Math.max(100, viewH - floorH - wainH - topH - 8)
  return { viewW, viewH, wallH, floorH, wainH, topH }
}

/** ธงราวยาวตลอดทางเดิน (ลาย pattern ใน SVG วาดครั้งเดียว) */
function BuntingStrip({ colors }: { colors: string[] }) {
  return (
    <svg aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-3 h-7 w-full">
      <defs>
        <pattern id="flags" width="168" height="28" patternUnits="userSpaceOnUse">
          {colors.map((c, i) => (
            <polygon key={i} points={`${i * 42 + 8},2 ${i * 42 + 34},2 ${i * 42 + 21},26`} style={{ fill: c }} />
          ))}
        </pattern>
      </defs>
      <rect x="0" y="0" width="100%" height="2" style={{ fill: 'var(--color-wood-dark)', opacity: 0.6 }} />
      <rect x="0" y="0" width="100%" height="28" fill="url(#flags)" />
    </svg>
  )
}

/** ป้ายแขวนบอกโซน */
function HangingSign({ title, christmas }: { title: string; subtitle?: string; christmas: boolean }) {
  return (
    <div className="flex flex-col items-center">
      <span aria-hidden="true" className="flex w-20 justify-between">
        <span className="h-6 w-0.5 bg-wood-dark" />
        <span className="h-6 w-0.5 bg-wood-dark" />
      </span>
      <div className="px-frame relative bg-paper px-4 py-2 text-center">
        {christmas && <Holly className="absolute -top-2 -left-3 w-5" />}
        <p className="font-pixel text-[11px] leading-relaxed whitespace-nowrap text-[#EE018F] sm:text-sm">{title}</p>
      </div>
    </div>
  )
}

/** กระดานดำกรอบไม้ท้ายทางเดิน ข้อความยาวเลื่อนอ่านในกระดานได้ */
function MessageBoard({ maxH, christmas, onOpen }: { maxH: number; christmas: boolean; onOpen: () => void }) {
  return (
    <section aria-label={closingBoard.title} className="flex w-full flex-col" style={{ maxHeight: maxH }}>
      <div className="relative flex min-h-0 flex-col bg-wood-dark p-2 shadow-[6px_10px_0_0_rgb(74_53_48/0.3)] sm:p-3">
        {christmas && <Holly className="absolute -top-2.5 -left-3 z-10 w-7" />}
        <div className="flex min-h-0 flex-col border-4 border-wood bg-[#4f6656] px-4 pt-4 pb-3 text-paper sm:px-6 sm:pt-5">
          <h2 className="shrink-0 text-center text-lg font-bold text-butter sm:text-xl">{closingBoard.title}</h2>
          <span aria-hidden="true" className="mx-auto mt-2 mb-3 block h-0.5 w-16 shrink-0 bg-paper/40" />
          <div
            data-scroll-y
            tabIndex={0}
            className="min-h-0 overflow-y-auto overscroll-contain pr-1 text-sm leading-relaxed whitespace-pre-line text-paper/95 [scrollbar-color:rgb(251_243_228/0.4)_transparent] sm:text-base"
          >
            {closingBoard.message}
            {closingBoard.from && <p className="mt-3 text-right font-semibold text-butter">{closingBoard.from}</p>}
          </div>
          <button
            type="button"
            onClick={onOpen}
            className="mt-3 inline-flex shrink-0 items-center gap-1.5 self-end rounded-[2px] bg-paper/15 px-2.5 py-1 text-xs font-semibold text-paper hover:bg-paper/25 sm:text-sm"
          >
            {/* <PixelIcon name="note" className="size-3.5" /> อ่านเต็ม ๆ */}
          </button>
        </div>
        {/* รางชอล์ก */}
        <span aria-hidden="true" className="absolute inset-x-6 -bottom-1.5 flex h-2 items-start gap-2 bg-wood px-3">
          <span className="mt-0.5 h-1 w-4 bg-paper" />
          <span className="mt-0.5 h-1 w-3 bg-blush" />
        </span>
      </div>
    </section>
  )
}

export default function DebutGalleryRoom() {
  const { christmas } = useSeason()
  /** ยังไม่กด "เริ่มเยี่ยมชม" (เข้าห้องใหม่ทุกครั้งจะเริ่มที่หน้าต่างนี้) */
  const [entered, setEntered] = useState(!hasDebutVideo)
  const videoRef = useRef<VideoScreenHandle>(null)
  const scrollerRef = useRef<HTMLDivElement>(null)
  const barRef = useRef<HTMLSpanElement>(null)
  const walkerRefs = useRef<(HTMLLIElement | null)[]>([])
  const [dims, setDims] = useState<Dims | null>(null)
  const [walkedOnce, setWalkedOnce] = useState(false)
  const [boardOpen, setBoardOpen] = useState(false)

  // ให้ตัวควบคุมการเดินอ่านสถานะล่าสุดได้โดยไม่ต้องสร้างใหม่
  const blockedRef = useRef(false)
  blockedRef.current = boardOpen || !entered

  /* ---------- วัดขนาดจอ แล้วจัดผนังใหม่เมื่อขนาดเปลี่ยนจริง ๆ ---------- */
  useLayoutEffect(() => {
    const el = scrollerRef.current
    if (!el) return
    const update = () =>
      setDims((prev) => {
        const next = measure(el)
        // มือถือ: แถบที่อยู่เว็บยืด-หดเล็กน้อย ไม่ต้องจัดผนังใหม่
        if (prev && prev.viewW === next.viewW && Math.abs(prev.viewH - next.viewH) < 60) return prev
        return next
      })
    update()
    const ro = new ResizeObserver(update)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const columns: PlacedColumn[] = useMemo(
    () => (dims ? buildCorridor(sections, portraits, hasDebutVideo, { wallH: dims.wallH, viewW: dims.viewW }, hasBoard) : []),
    [dims],
  )

  /* ---------- การเดิน (กล้อง) + เมมเบอร์เดินตาม ---------- */
  const ctl = useRef({ press: (_dir: -1 | 1) => {}, release: (_dir: -1 | 1) => {}, step: (_dir: -1 | 1) => {}, toEnd: (_dir: -1 | 1) => {} })
  const walkState = useRef(members.map(() => ({ x: NaN, wander: 0, nextWander: 0, walking: false, lean: 0 })))

  useEffect(() => {
    const el = scrollerRef.current
    if (!el || !dims) return
    let pos = el.scrollLeft
    let target: number | null = null
    let held: -1 | 0 | 1 = 0
    let pressAt = 0
    let pressFrom = 0
    let last = performance.now()
    let raf = 0
    let moved = false

    const maxScroll = () => el.scrollWidth - el.clientWidth
    const clamp = (v: number) => Math.max(0, Math.min(maxScroll(), v))
    // ความเร็วเดิน (px/วินาที): ค่อย ๆ เลื่อนแบบเดินชม ไม่วูบ
    const maxSpeed = Math.min(240, Math.max(90, dims.viewW * 0.45))
    const speed = maxSpeed * 0.85
    let vel = 0
    /** ก้าวหนึ่งครั้ง = เลื่อนให้รูป/ชิ้นถัดไปมาอยู่กลางจอ (จอกว้างข้ามได้ทีละหลายชิ้น) */
    const nextStop = (from: number, dir: -1 | 1) => {
      const vw = el.clientWidth
      const center = from + vw / 2
      const minMove = Math.min(vw * 0.35, 320)
      const centers = [...el.querySelectorAll<HTMLElement>('[data-col]')].map((c) => c.offsetLeft + c.offsetWidth / 2)
      const hit = dir === 1 ? centers.find((c) => c > center + minMove) : [...centers].reverse().find((c) => c < center - minMove)
      return clamp(hit === undefined ? (dir === 1 ? maxScroll() : 0) : hit - vw / 2)
    }

    ctl.current = {
      press(dir) {
        held = dir
        pressAt = performance.now()
        pressFrom = target ?? pos
        target = target ?? pos
      },
      release(dir) {
        if (held !== dir) return
        held = 0
        // แตะสั้น ๆ = ก้าวไปหนึ่งช่วงจอ
        if (performance.now() - pressAt < 240) target = nextStop(pressFrom, dir)
      },
      step(dir) {
        target = nextStop(target ?? pos, dir)
      },
      toEnd(dir) {
        target = dir === 1 ? maxScroll() : 0
      },
    }

    // ปัดนิ้วเอง = ยกเลิกการเดินอัตโนมัติ
    const stopAuto = () => {
      target = null
      held = 0
      vel = 0
    }
    // ล้อเมาส์แนวตั้ง → เดินซ้าย/ขวา
    const onWheel = (e: WheelEvent) => {
      // หมุนล้อบนกระดานข้อความ = เลื่อนอ่านข้อความ (จนสุดแล้วค่อยเดินต่อ)
      const box = (e.target as HTMLElement).closest<HTMLElement>('[data-scroll-y]')
      if (box) {
        const canDown = box.scrollTop + box.clientHeight < box.scrollHeight - 1
        const canUp = box.scrollTop > 0
        if ((e.deltaY > 0 && canDown) || (e.deltaY < 0 && canUp)) return
      }
      if (Math.abs(e.deltaY) <= Math.abs(e.deltaX)) {
        target = null
        return
      }
      e.preventDefault()
      const unit = e.deltaMode === 1 ? 40 : 1
      target = clamp((target ?? pos) + e.deltaY * unit * 1.2)
    }
    el.addEventListener('touchstart', stopAuto, { passive: true })
    el.addEventListener('wheel', onWheel, { passive: false })

    const slotOf = (i: number) => 0.1 + (i * 0.8) / Math.max(1, members.length - 1)

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now

      if (held) target = clamp((target ?? pos) + held * speed * dt)
      if (target !== null) {
        const d = target - pos
        // ค่อย ๆ ออกตัว เดินด้วยความเร็วคงที่ แล้วค่อย ๆ ชะลอหยุด
        const want = Math.sign(d) * Math.min(maxSpeed, Math.abs(d) * 1.5)
        vel += (want - vel) * Math.min(1, dt * 2.5)
        if (Math.abs(d) < 1 && Math.abs(vel) < 6 && !held) {
          pos = target
          target = null
          vel = 0
        } else {
          pos += Math.sign(vel) * Math.min(Math.abs(vel * dt), Math.abs(d) + 0.5)
        }
        el.scrollLeft = pos
      } else {
        pos = el.scrollLeft
        vel = 0
      }

      const max = maxScroll()
      if (barRef.current) barRef.current.style.transform = `scaleX(${max > 0 ? Math.min(1, pos / max) : 0})`
      if (!moved && pos > 30) {
        moved = true
        setWalkedOnce(true)
      }

      // เมมเบอร์: เป้าหมายคือ "ตำแหน่งประจำ" ในจอ + เดินเล่นไปมาเล็กน้อย ถ้าห่างมากจะรีบเดินตาม
      const vw = el.clientWidth
      walkerRefs.current.forEach((node, i) => {
        if (!node) return
        const st = walkState.current[i]
        if (now > st.nextWander) {
          st.wander = Math.random() < 0.35 ? 0 : (Math.random() - 0.5) * vw * 0.12
          st.nextWander = now + 2500 + Math.random() * 5000
        }
        const home = pos + vw * slotOf(i) + st.wander
        if (Number.isNaN(st.x)) st.x = home
        const d = home - st.x
        const sp = 46 + (i % 3) * 8 + Math.abs(d) * 2.2
        st.x += Math.sign(d) * Math.min(Math.abs(d), sp * dt)
        const walking = Math.abs(d) > 2
        if (walking !== st.walking) {
          st.walking = walking
          node.classList.toggle('is-walking', walking)
        }
        const lean = walking ? Math.sign(d) * Math.min(6, 2 + Math.abs(d) / 60) : 0
        if (lean !== st.lean) {
          st.lean = lean
          ;(node.firstElementChild as HTMLElement | null)?.style.setProperty('rotate', `${lean}deg`)
        }
        node.style.transform = `translate3d(${st.x}px,0,0)`
      })

      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)

    return () => {
      cancelAnimationFrame(raf)
      el.removeEventListener('touchstart', stopAuto)
      el.removeEventListener('wheel', onWheel)
    }
  }, [dims])

  /* ---------- คีย์บอร์ด ← → (Home / End ไปต้น / ท้ายทาง) ---------- */
  useEffect(() => {
    const dirOf = (k: string) => (k === 'ArrowRight' ? 1 : k === 'ArrowLeft' ? -1 : 0)
    const down = (e: KeyboardEvent) => {
      if (blockedRef.current) return
      const dir = dirOf(e.key)
      if (dir) {
        e.preventDefault()
        if (!e.repeat) ctl.current.press(dir)
      } else if (e.key === 'Home' || e.key === 'End') {
        e.preventDefault()
        ctl.current.toEnd(e.key === 'End' ? 1 : -1)
      }
    }
    const up = (e: KeyboardEvent) => {
      const dir = dirOf(e.key)
      if (dir) ctl.current.release(dir)
    }
    window.addEventListener('keydown', down)
    window.addEventListener('keyup', up)
    return () => {
      window.removeEventListener('keydown', down)
      window.removeEventListener('keyup', up)
    }
  }, [])


  /** ปุ่มเดินบนจอ: แตะ = ก้าว, กดค้าง = เดินต่อเนื่อง */
  const walkButton = (dir: -1 | 1) => (
    <button
      type="button"
      aria-label={dir === 1 ? 'เดินไปทางขวา' : 'เดินไปทางซ้าย'}
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId)
        ctl.current.press(dir)
      }}
      onPointerUp={() => ctl.current.release(dir)}
      onPointerCancel={() => ctl.current.release(dir)}
      onClick={(e) => {
        // กด Enter / Space ที่ปุ่ม (ไม่ใช่นิ้ว/เมาส์)
        if (e.detail === 0) ctl.current.step(dir)
      }}
      onContextMenu={(e) => e.preventDefault()}
      className="px-frame-flat grid size-14 shrink-0 touch-none place-items-center bg-paper text-roof select-none active:translate-y-0.5 active:bg-white sm:size-12 [@media(max-height:500px)]:size-10"
    >
      <PixelIcon name={dir === 1 ? 'next' : 'prev'} className="size-7 sm:size-6" />
    </button>
  )

  const charH = dims ? Math.round(dims.floorH * (dims.viewW < 640 ? 0.6 : 0.68)) : 64

  return (
    <div className="flex h-[calc(100dvh-env(safe-area-inset-top,0px)-env(safe-area-inset-bottom,0px))] flex-col overflow-hidden bg-[#d9c7ac]">
      {/* แถบบน: กลับ + ชื่อห้อง */}
      <header className="relative z-30 shrink-0 border-b-4 border-wood-dark bg-wood text-paper">
        <div className="mx-auto flex max-w-5xl items-center gap-3 px-3 py-1.5 [@media(max-height:500px)]:py-0">
          <Link to="/" className="inline-flex min-h-11 [@media(max-height:500px)]:min-h-9 items-center gap-2 px-2 font-semibold hover:bg-white/10">
            <PixelIcon name="back" className="size-4" />
            <span>กลับ</span>
          </Link>
          <h1 className="ml-auto flex items-center gap-2 truncate pr-2 text-sm font-bold sm:text-base">
            <PixelIcon name="camera" className="size-4 shrink-0" />
            DAY ONE AND ONE DAY
          </h1>
        </div>
      </header>

      <EntryGate
        open={!entered}
        onEnter={() => {
          // เริ่มเล่นในจังหวะที่ผู้ใช้กดเลย เบราว์เซอร์จะยอมให้มีเสียง
          videoRef.current?.start()
          setEntered(true)
        }}
      />

      {/* ทางเดิน (เลื่อนแนวนอน) */}
      <div
        ref={scrollerRef}
        tabIndex={-1}
        aria-label="ทางเดินชมรูป ใช้ปุ่มลูกศรซ้ายขวาเพื่อเดิน"
        className="relative min-h-0 flex-1 overflow-x-auto overflow-y-hidden overscroll-x-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {dims && (
          <div
            className="wallpaper relative flex h-full w-max text-ink"
            style={{ paddingLeft: dims.viewW * 0.06, paddingRight: Math.max(24, (dims.viewW - (columns.at(-1)?.width ?? 0)) / 2) }}
          >
            <BuntingStrip colors={christmas ? XMAS_FLAGS : FLAGS} />
            {/* ผนังไม้ครึ่งล่าง + พื้นไม้ ยาวตลอดทาง */}
            <div
              aria-hidden="true"
              className="absolute inset-x-0 border-t-4 border-wood bg-wood-light/60 bg-[repeating-linear-gradient(90deg,transparent_0_46px,rgb(116_80_56/0.25)_46px_49px)]"
              style={{ bottom: dims.floorH, height: dims.wainH }}
            />
            <div aria-hidden="true" className="wood-floor absolute inset-x-0 bottom-0 border-t-4 border-wood-dark" style={{ height: dims.floorH }} />

            {columns.map((col) => (
              <div key={col.key} data-col className="relative z-10 flex shrink-0 flex-col" style={{ marginLeft: col.gapBefore, width: col.width || undefined }}>
                <div
                  className={`flex flex-col items-center ${
                    col.kind === 'photos' ? { start: 'justify-start', center: 'justify-center', end: 'justify-end' }[col.align] : 'justify-center'
                  }`}
                  style={{ marginTop: dims.topH, height: dims.wallH, gap: col.kind === 'photos' ? col.gap : undefined }}
                >
                  {col.kind === 'intro' && (
                    <div className="flex flex-col items-center text-center">
                      <HangingSign title="DAY ONE" subtitle="AND ONE DAY" christmas={christmas} />
                      <p className="mt-5 max-w-96 text-sm font-bold text-ink/75 sm:text-base [@media(max-height:500px)]:hidden">วันแรกที่ได้เป็น 4EVE หน้าตาประมาณไหน</p>
                      <p className="mt-6 inline-flex [@media(max-height:500px)]:mt-3 items-center gap-2 rounded-[2px] bg-paper/90 px-3 py-1.5 text-sm font-semibold shadow-[2px_2px_0_0_rgb(74_53_48/0.25)]">
                        กด
                        <PixelIcon name="prev" className="size-4 animate-bob text-roof" />
                        <PixelIcon name="next" className="size-4 animate-bob text-roof" />
                        เพื่อเดินชม
                      </p>
                    </div>
                  )}
                  {col.kind === 'video' && (
                    <div className="w-full">
                      <VideoScreen ref={videoRef} />
                    </div>
                  )}
                  {col.kind === 'sign' && <HangingSign title={col.title} subtitle={col.subtitle} christmas={christmas} />}
                  {col.kind === 'members' && (
                    <div className="flex items-center gap-4 sm:gap-8">
                      {col.slots.map((s) => (
                        <WallFrame
                          key={s.photo.id}
                          photo={s.photo}
                          index={s.index}
                          plaque
                          uniform
                          style={{ width: s.width }}
                          className="shrink-0"
                        />
                      ))}
                    </div>
                  )}
                  {col.kind === 'photos' &&
                    col.slots.map((s) => (
                      <WallFrame
                        key={s.photo.id}
                        photo={s.photo}
                        index={s.index}
                        style={{ width: s.width }}
                        className="shrink-0"
                      />
                    ))}
                  {col.kind === 'board' && <MessageBoard maxH={dims.wallH} christmas={christmas} onOpen={() => setBoardOpen(true)} />}
                </div>
                {/* ของตกแต่งบนพื้น */}
                {col.kind === 'photos' && col.decor && (
                  <span aria-hidden="true" className="absolute left-1/2 -translate-x-1/2" style={{ bottom: dims.floorH * 0.55 }}>
                    {col.decor === 'tree' && christmas ? <ChristmasTree className="h-20 sm:h-24" /> : <Plant className="origin-bottom scale-125" />}
                  </span>
                )}
              </div>
            ))}

            {/* เมมเบอร์เดินตาม (ตำแหน่งขยับด้วย requestAnimationFrame ไม่ re-render) */}
            <ul aria-label="เมมเบอร์เดินชมรูปไปด้วยกัน" className="pointer-events-none absolute inset-x-0 bottom-0 z-20" style={{ height: dims.floorH }}>
              {members.map((m, i) => {
                const back = i % 2 === 1
                return (
                  <li
                    key={m.id}
                    ref={(n) => {
                      walkerRefs.current[i] = n
                    }}
                    title={m.name}
                    className="absolute top-0 left-0 will-change-transform"
                    style={{ zIndex: back ? 1 : 2 }}
                  >
                    <div
                      className="absolute flex -translate-x-1/2 flex-col items-center transition-[rotate] duration-200"
                      style={{ top: dims.floorH * (back ? 0.08 : 0.24), scale: back ? 0.9 : 1, transformOrigin: '50% 100%' }}
                    >
                      {/* สไปรต์ 16×23 พิกเซล */}
                      <div style={{ height: charH, width: Math.round((charH * 16) / 23) }}>
                        <PixelMember member={m} hat={christmas} walker delay={`${(i % 3) * 0.18}s`} className="block size-full" />
                      </div>
                    </div>
                  </li>
                )
              })}
            </ul>
          </div>
        )}
      </div>

      {/* ปุ่มเดิน (อยู่บนจอเสมอ ใช้ได้ทั้งมือถือและเดสก์ท็อป) */}
      <nav aria-label="ปุ่มเดิน" className="relative z-30 shrink-0 border-t-4 border-wood-dark bg-wood px-3 py-2.5 sm:py-2 [@media(max-height:500px)]:py-1">
        <div className="mx-auto flex max-w-xl items-center gap-4">
          {walkButton(-1)}
          <div className="flex min-w-0 flex-1 flex-col items-center gap-1.5">
            <span aria-hidden="true" className="relative block h-2.5 w-full overflow-hidden bg-wood-dark">
              <span ref={barRef} className="absolute inset-0 origin-left bg-butter" style={{ transform: 'scaleX(0)' }} />
            </span>
            <span className="truncate text-xs text-paper/85">
              {walkedOnce ? `` : 'กด ← → หรือปัดหน้าจอซ้ายขวาเพื่อเดินได้'}
              <span className="hidden sm:inline"> · ใช้ ← → บนคีย์บอร์ดหรือปัดหน้าจอเพื่อเดินได้</span>
            </span>
          </div>
          {walkButton(1)}
        </div>
      </nav>

      {/* อ่านข้อความบนกระดานเต็ม ๆ */}
      <Modal open={boardOpen} onClose={() => setBoardOpen(false)} title={closingBoard.title} size="lg">
        <p className="max-h-[65dvh] overflow-y-auto text-base leading-relaxed whitespace-pre-line">{closingBoard.message}</p>
        {closingBoard.from && <p className="mt-4 text-right font-semibold text-roof">{closingBoard.from}</p>}
      </Modal>

    </div>
  )
}
