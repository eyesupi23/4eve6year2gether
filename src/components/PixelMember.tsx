import type { CSSProperties } from 'react'
import type { HairStyle, Member } from '../data/members'
import { items } from './ItemSticker'

/**
 * สไปรต์ผู้หญิงนั่งกอดของประจำตัว กว้าง 16 สูง 24 พิกเซล (แถวบนสุดเผื่อหูกระต่าย / มวยผม)
 * H ผม  h ไฮไลต์ผม  S ผิว  E ตา  B แก้ม  O ชุด  K รองเท้า
 */
const base = [
  '................',
  '................',
  '................',
  '................',
  '.....HHHHHH.....',
  '....HHhhHHHH....',
  '...HHhHHHHHHH...',
  '...HHHHHHHHHH...',
  '...HSSSSSSSSH...',
  '...HSESSSSESH...',
  '...HSESSSSESH...',
  '...HBSSSSSSBH...',
  '....SSSSSSSS....',
  '.....SSSSSS.....',
  '....OOOOOOOO....',
  '...OOOOOOOOOO...',
  '...OOOOOOOOOO...',
  '...OOOOOOOOOO...',
  '..OOOOOOOOOOOO..',
  '..OOOOOOOOOOOO..',
  '..OOOOOOOOOOOO..',
  '..OOOOOOOOOOOO..',
  '..SS........SS..',
  '..KK........KK..',
]

/** แทนที่ทั้งแถวตามทรงผม (เลขแถว → แถวใหม่ กว้าง 16) */
const hairOverrides: Record<HairStyle, Record<number, string>> = {
  bob: {
    11: '...HBSSSSSSBH...',
    12: '...HSSSSSSSSH...',
    13: '...HHSSSSSSHH...',
  },
  ponytail: {
    6: '...HHhHHHHHHHH..',
    7: '...HHHHHHHHHHH..',
    8: '...HSSSSSSSSHH..',
    9: '...HSESSSSESHH..',
    10: '...HSESSSSES.H..',
    11: '...HBSSSSSSB.H..',
    12: '....SSSSSSSS.H..',
    13: '.....SSSSSS..H..',
  },
  twin: {
    6: '..HHHhHHHHHHHH..',
    7: '..HHHHHHHHHHHH..',
    8: '..HHSSSSSSSSHH..',
    9: '..H.SESSSSES.H..',
    10: '..H.SESSSSES.H..',
    11: '..HHBSSSSSSBHH..',
    12: '..H.SSSSSSSS.H..',
    13: '..H..SSSSSS..H..',
  },
  long: {
    12: '...HSSSSSSSSH...',
    13: '...HHSSSSSSHH...',
    14: '...HOOOOOOOOH...',
    15: '..HHOOOOOOOOHH..',
    16: '..HHOOOOOOOOHH..',
    17: '...HOOOOOOOOH...',
  },
  bun: {
    2: '.......HH.......',
    3: '......HHHH......',
  },
  straight: {
    6: '..HHHhHHHHHHHH..',
    7: '..HHHHHHHHHHHH..',
    8: '..HHSSSSSSSSHH..',
    9: '..HHSESSSSESHH..',
    10: '..HHSESSSSESHH..',
    11: '..HHBSSSSSSBHH..',
    12: '..HHSSSSSSSSHH..',
    13: '..HH.SSSSSS.HH..',
    14: '..HHOOOOOOOOHH..',
    15: '..HHOOOOOOOOHH..',
    16: '..HHOOOOOOOOHH..',
    17: '..HHOOOOOOOOHH..',
  },
  wavy: {
    9: '..HHSESSSSESHH..',
    10: '...HSESSSSESH...',
    11: '..HHBSSSSSSBHH..',
    12: '..HHSSSSSSSSHH..',
    13: '...HHSSSSSSHH...',
    14: '..HHOOOOOOOOHH..',
    15: '..HHOOOOOOOOHH..',
    16: '...HOOOOOOOOH...',
    17: '..HHOOOOOOOOHH..',
  },
}

const ITEM_X = 4
const ITEM_Y = 15

/** หูกระต่ายคาดผม สำหรับคนที่ถือกระต่าย */
const bunnyEars = ['.....WW..WW.....', '.....WK..KW.....', '.....WK..KW.....', '.....WW..WW.....']

/** หมวกซานต้า (ธีมคริสต์มาส) ทับแถว 1–5 */
const santaHat = [
  '...........WW...',
  '........RRRWW...',
  '......RRRRrR....',
  '....RRRRRRRRR...',
  '...WWWWWWWWWW...',
]

/** ปากยิ้ม กับ ปากกำลังร้องเพลง สลับกันเป็นแอนิเมชัน */
const smile: [number, number][] = [[6, 12], [9, 12], [7, 13], [8, 13]]
const singing: [number, number][] = [[7, 12], [8, 12], [7, 13], [8, 13]]

function shade(hex: string, amount: number) {
  const n = parseInt(hex.slice(1), 16)
  const ch = (v: number) => Math.max(0, Math.min(255, Math.round(v + (amount > 0 ? (255 - v) * amount : v * amount))))
  return `rgb(${ch(n >> 16)} ${ch((n >> 8) & 0xff)} ${ch(n & 0xff)})`
}

type Pixel = { x: number; y: number; fill: string }

/** ท่ายืน/เดิน: ขาอยู่ใต้กระโปรง (แถว 22–23) สลับยกเท้าซ้าย-ขวาเป็นแอนิเมชัน */
const legsStand = ['....SS....SS....', '....KK....KK....']
const legsStepA = ['....SS....KK....', '....KK..........']
const legsStepB = ['....KK....SS....', '..........KK....']

function legPixels(rows: string[], skin: string): Pixel[] {
  const colors: Record<string, string> = { S: skin, K: '#8a6252' }
  return rows.flatMap((row, y) => [...row].flatMap((c, x) => (colors[c] ? [{ x, y: y + 22, fill: colors[c] }] : [])))
}

function buildPixels(member: Member, hat: boolean, walker = false): Pixel[] {
  const rows = [...base]
  for (const [i, row] of Object.entries(hairOverrides[member.hairStyle])) rows[Number(i)] = row
  if (walker) rows.splice(22, 2, '................', '................')
  const skin = member.skin ?? '#efcfb2'
  const palette: Record<string, string> = {
    H: member.hair,
    h: shade(member.hair, 0.3),
    S: skin,
    E: '#4a3530',
    B: '#eaa3a0',
    O: member.outfit,
    K: '#8a6252',
  }
  const grid = new Map<string, string>()
  const put = (x: number, y: number, fill: string) => grid.set(`${x},${y}`, fill)

  rows.forEach((row, y) => [...row].forEach((c, x) => palette[c] && put(x, y, palette[c])))

  if (hat) {
    // เคลียร์มวยผม/หูกระต่ายด้านบนออก แล้ววางหมวก
    for (const key of [...grid.keys()]) if (Number(key.split(',')[1]) < 4) grid.delete(key)
    const hatColors: Record<string, string> = { R: '#c0605e', r: '#9c4a4a', W: '#fbf7f0' }
    santaHat.forEach((row, y) => [...row].forEach((c, x) => hatColors[c] && put(x, y + 1, hatColors[c])))
  } else if (member.item === 'bunny') {
    const ear: Record<string, string> = { W: '#faf5ef', K: '#eaaab0' }
    bunnyEars.forEach((row, y) => [...row].forEach((c, x) => ear[c] && put(x, y + 1, ear[c])))
  }

  // ของที่ถือ: วาดเส้นขอบรอบ ๆ ก่อน แล้วค่อยลงสีตัวของ
  const art = items[member.item]
  const cells: Pixel[] = []
  art.rows.forEach((row, y) =>
    [...row].forEach((c, x) => {
      if (art.colors[c]) cells.push({ x: x + ITEM_X, y: y + ITEM_Y, fill: art.colors[c] })
    }),
  )
  const filled = new Set(cells.map((p) => `${p.x},${p.y}`))
  for (const { x, y } of cells) {
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      if (!filled.has(`${x + dx},${y + dy}`)) put(x + dx, y + dy, art.outline)
    }
  }
  for (const p of cells) put(p.x, p.y, p.fill)

  // มือสองข้างจับของไว้
  put(ITEM_X - 1, ITEM_Y + 4, skin)
  put(ITEM_X + 8, ITEM_Y + 4, skin)

  return [...grid].map(([key, fill]) => {
    const [x, y] = key.split(',').map(Number)
    return { x, y, fill }
  })
}

type Props = {
  member: Member
  /** หน่วงจังหวะร้องเพลงให้แต่ละคนไม่พร้อมกันเป๊ะ */
  delay?: string
  className?: string
  /** ใส่หมวกซานต้า (ธีมคริสต์มาส) */
  hat?: boolean
  /**
   * ท่ายืนเดินได้ (ใช้ในห้องแกลเลอรี): ใส่ class `is-walking` ที่ตัวแม่เมื่อกำลังเดิน
   * ขาจะสลับก้าวและตัวเด้งตามจังหวะ (ดู .walker ใน index.css)
   */
  walker?: boolean
}

export function PixelMember({ member, delay = '0s', className = '', hat = false, walker = false }: Props) {
  const pixels = buildPixels(member, hat, walker)
  const skin = member.skin ?? '#efcfb2'
  const style = { '--sing-delay': delay, animationDelay: delay } as CSSProperties

  return (
    <svg
      viewBox={`0 1 16 ${base.length - 1}`}
      shapeRendering="crispEdges"
      className={`animate-sway overflow-visible ${walker ? 'walker' : ''} ${className}`}
      style={style}
      role="img"
      aria-label={`${member.name} กอด${member.itemLabel} กำลังร้องเพลง`}
    >
      {pixels.map((p) => (
        <rect key={`${p.x}-${p.y}`} x={p.x} y={p.y} width="1" height="1" fill={p.fill} />
      ))}
      {walker &&
        ([['leg-stand', legsStand], ['leg-a', legsStepA], ['leg-b', legsStepB]] as const).map(([cls, legRows]) => (
          <g key={cls} className={cls}>
            {legPixels([...legRows], skin).map((p) => (
              <rect key={`${p.x}-${p.y}`} x={p.x} y={p.y} width="1" height="1" fill={p.fill} />
            ))}
          </g>
        ))}
      {/* ประกายในตา */}
      <rect x="5" y="9" width="0.5" height="0.5" fill="#fff" />
      <rect x="10" y="9" width="0.5" height="0.5" fill="#fff" />
      <g className="sing-a" fill="#b75d63">
        {smile.map(([x, y]) => (
          <rect key={`s${x}-${y}`} x={x} y={y} width="1" height="1" />
        ))}
      </g>
      <g className="sing-b" fill="#b75d63">
        {singing.map(([x, y]) => (
          <rect key={`o${x}-${y}`} x={x} y={y} width="1" height="1" />
        ))}
      </g>
    </svg>
  )
}
