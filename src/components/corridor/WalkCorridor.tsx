import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { PixelIcon, type IconName } from '../PixelIcon'
import { PixelMember } from '../PixelMember'
import { members } from '../../data/members'
import { useSeason } from '../../theme/season'

/**
 * ทางเดินยาวแนวนอนแบบห้อง gallery (ใช้ซ้ำในห้องอื่นได้)
 * - กด/ค้างปุ่ม ← → บนจอ หรือคีย์บอร์ด, มือถือปัดได้, เดสก์ท็อปหมุนล้อเมาส์ได้
 * - เมมเบอร์ 7 คนเดินตาม
 * - children = คอลัมน์บนผนัง: แต่ละคอลัมน์ใส่ attribute `data-col` (ใช้หาจุดหยุดตอนแตะปุ่มก้าว)
 *   และวางของในช่วงผนัง: marginTop = dims.topH, height = dims.wallH
 */

export type CorridorDims = { viewW: number; viewH: number; wallH: number; floorH: number; wainH: number; topH: number }

function measure(el: HTMLElement): CorridorDims {
  const viewW = el.clientWidth
  const viewH = el.clientHeight
  const short = viewH < 420
  const floorH = Math.round(short ? Math.min(90, Math.max(58, viewH * 0.24)) : Math.min(150, Math.max(100, viewH * 0.19)))
  const wainH = short ? 10 : viewH < 640 ? 22 : 34
  const topH = short ? 34 : viewH < 640 ? 40 : 52
  const wallH = Math.max(100, viewH - floorH - wainH - topH - 8)
  return { viewW, viewH, wallH, floorH, wainH, topH }
}

const FLAGS = ['var(--color-blush)', 'var(--color-butter)', 'var(--color-sage)', 'var(--color-dusty)']
const XMAS_FLAGS = ['var(--color-holly)', 'var(--color-snow)', 'var(--color-pine)', 'var(--color-butter)']

function BuntingStrip({ colors, id }: { colors: string[]; id: string }) {
  return (
    <svg aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-3 h-7 w-full">
      <defs>
        <pattern id={id} width="168" height="28" patternUnits="userSpaceOnUse">
          {colors.map((c, i) => (
            <polygon key={i} points={`${i * 42 + 8},2 ${i * 42 + 34},2 ${i * 42 + 21},26`} style={{ fill: c }} />
          ))}
        </pattern>
      </defs>
      <rect x="0" y="0" width="100%" height="2" style={{ fill: 'var(--color-wood-dark)', opacity: 0.6 }} />
      <rect x="0" y="0" width="100%" height="28" fill={`url(#${id})`} />
    </svg>
  )
}

type Props = {
  /** ชื่อบนแถบด้านบน */
  title: string
  icon: IconName
  /** คำอธิบายทางเดินสำหรับ screen reader */
  label: string
  /** ปิดการกดคีย์บอร์ดชั่วคราว (เช่น ตอนเปิดหน้าต่างอื่นทับ) */
  blocked?: boolean
  children: (dims: CorridorDims) => ReactNode
}

export function WalkCorridor({ title, icon, label, blocked = false, children }: Props) {
  const { christmas } = useSeason()
  const scrollerRef = useRef<HTMLDivElement>(null)
  const barRef = useRef<HTMLSpanElement>(null)
  const walkerRefs = useRef<(HTMLLIElement | null)[]>([])
  const [dims, setDims] = useState<CorridorDims | null>(null)
  const [endPad, setEndPad] = useState(0)
  const [walkedOnce, setWalkedOnce] = useState(false)
  const blockedRef = useRef(blocked)
  blockedRef.current = blocked

  useLayoutEffect(() => {
    const el = scrollerRef.current
    if (!el) return
    const update = () =>
      setDims((prev) => {
        const next = measure(el)
        if (prev && prev.viewW === next.viewW && Math.abs(prev.viewH - next.viewH) < 60) return prev
        return next
      })
    update()
    const ro = new ResizeObserver(update)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  // สุดทาง: ให้ชิ้นสุดท้ายมาอยู่กลางจอพอดี
  useLayoutEffect(() => {
    const el = scrollerRef.current
    if (!el || !dims) return
    const cols = el.querySelectorAll<HTMLElement>('[data-col]')
    const lastW = cols[cols.length - 1]?.offsetWidth ?? 0
    setEndPad(Math.max(24, (dims.viewW - lastW) / 2))
  }, [dims, children])

  const ctl = useRef({ press: (_d: -1 | 1) => {}, release: (_d: -1 | 1) => {}, step: (_d: -1 | 1) => {}, toEnd: (_d: -1 | 1) => {} })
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
    let vel = 0

    const maxScroll = () => el.scrollWidth - el.clientWidth
    const clamp = (v: number) => Math.max(0, Math.min(maxScroll(), v))
    const maxSpeed = Math.min(240, Math.max(90, dims.viewW * 0.45))
    const speed = maxSpeed * 0.85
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
        if (performance.now() - pressAt < 240) target = nextStop(pressFrom, dir)
      },
      step(dir) {
        target = nextStop(target ?? pos, dir)
      },
      toEnd(dir) {
        target = dir === 1 ? maxScroll() : 0
      },
    }

    const stopAuto = () => {
      target = null
      held = 0
      vel = 0
    }
    const onWheel = (e: WheelEvent) => {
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
      <header className="relative z-30 shrink-0 border-b-4 border-wood-dark bg-wood text-paper">
        <div className="mx-auto flex max-w-5xl items-center gap-3 px-3 py-1.5 [@media(max-height:500px)]:py-0">
          <Link to="/" className="inline-flex min-h-11 items-center gap-2 px-2 font-semibold hover:bg-white/10 [@media(max-height:500px)]:min-h-9">
            <PixelIcon name="back" className="size-4" />
            <span>กลับ</span>
          </Link>
          <h1 className="ml-auto flex items-center gap-2 truncate pr-2 text-sm font-bold sm:text-base">
            <PixelIcon name={icon} className="size-4 shrink-0" />
            {title}
          </h1>
        </div>
      </header>

      <div
        ref={scrollerRef}
        tabIndex={-1}
        aria-label={label}
        className="relative min-h-0 flex-1 overflow-x-auto overflow-y-hidden overscroll-x-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {dims && (
          <div className="wallpaper relative flex h-full w-max text-ink" style={{ paddingLeft: dims.viewW * 0.06, paddingRight: endPad }}>
            <BuntingStrip colors={christmas ? XMAS_FLAGS : FLAGS} id="corridor-flags" />
            <div
              aria-hidden="true"
              className="absolute inset-x-0 border-t-4 border-wood bg-wood-light/60 bg-[repeating-linear-gradient(90deg,transparent_0_46px,rgb(116_80_56/0.25)_46px_49px)]"
              style={{ bottom: dims.floorH, height: dims.wainH }}
            />
            <div aria-hidden="true" className="wood-floor absolute inset-x-0 bottom-0 border-t-4 border-wood-dark" style={{ height: dims.floorH }} />

            {children(dims)}

            <ul aria-label="เมมเบอร์เดินชมไปด้วยกัน" className="pointer-events-none absolute inset-x-0 bottom-0 z-20" style={{ height: dims.floorH }}>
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

      <nav aria-label="ปุ่มเดิน" className="relative z-30 shrink-0 border-t-4 border-wood-dark bg-wood px-3 py-2.5 sm:py-2 [@media(max-height:500px)]:py-1">
        <div className="mx-auto flex max-w-xl items-center gap-4">
          {walkButton(-1)}
          <div className="flex min-w-0 flex-1 flex-col items-center gap-1.5">
            <span aria-hidden="true" className="relative block h-2.5 w-full overflow-hidden bg-wood-dark">
              <span ref={barRef} className="absolute inset-0 origin-left bg-butter" style={{ transform: 'scaleX(0)' }} />
            </span>
            <span className="truncate text-xs text-paper/85">
              {walkedOnce ? '' : 'กด ← → หรือปัดหน้าจอซ้ายขวาเพื่อเดินได้'}
              <span className="hidden sm:inline"> · ใช้ ← → บนคีย์บอร์ดหรือปัดหน้าจอเพื่อเดินได้</span>
            </span>
          </div>
          {walkButton(1)}
        </div>
      </nav>
    </div>
  )
}
