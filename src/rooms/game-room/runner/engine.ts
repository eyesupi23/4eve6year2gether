/**
 * FEVE RUN: เกมวิ่งไม่รู้จบ กดเพื่อกระโดด (กดซ้ำกลางอากาศ = กระโดด 2 ชั้น)
 * หลบลัง/ลำโพง เก็บโลโก้ 4EVE ยิ่งวิ่งนานยิ่งเร็ว ชน = จบเกม
 *
 * พิกัดในเกมใช้หน่วย W×H (256×192) แต่ canvas จริงใหญ่กว่า SCALE เท่า
 * ฉากพิกเซลยังคมเหมือนเดิม ส่วนรูปตัวละคร (รูปถ่าย) จะชัดพอเห็นหน้า
 * ปรับความยากได้ที่ค่าคงที่ด้านล่าง
 */
export const W = 256
export const H = 192 // จอ 4:3
export const SCALE = 4
const GROUND = H - 22
const PLAYER_X = 30
/** ขนาดตัวละครในเกม (รูปใน public/game กว้าง:สูง = 220:640) */
const PLAYER_H = 60
const PLAYER_W = Math.round((PLAYER_H * 220) / 640)

const GRAVITY = 1000
const JUMP_V = -320
const DOUBLE_JUMP_V = -270
const START_SPEED = 95
const MAX_SPEED = 215
const SPEED_UP = 3.5 // px/s ที่เร็วขึ้นต่อวินาที
const LOGO_POINTS = 5

const C = {
  wall: '#f1e5d1',
  wallDark: '#e7d7bd',
  blush: '#e9b8b3',
  woodLight: '#caa07a',
  wood: '#a87b57',
  woodDark: '#745038',
  ink: '#4a3530',
  roof: '#c27c74',
  glow: '#f3cf8e',
  paper: '#fbf3e4',
}

/**
 * ของที่เก็บ: โลโก้ 4EVE (public/4EVE2.png 99×32 พื้นใส)
 * LOGO_CROP = ส่วนที่มีโลโก้จริง (ตัดขอบใสออก) ถ้าเปลี่ยนรูปให้แก้ค่านี้ด้วย
 */
const LOGO_SRC = '/4EVE2.png'
const LOGO_CROP = { x: 8, y: 5, w: 82, h: 22 }
/** ขนาดโลโก้ในเกม (หน่วยเกม) */
const LOGO_H = 11
const LOGO_W = Math.round((LOGO_H * LOGO_CROP.w) / LOGO_CROP.h)
const logo = typeof Image !== 'undefined' ? Object.assign(new Image(), { src: LOGO_SRC }) : null

type Kind = 'crate' | 'stack' | 'amp'
type Obstacle = { x: number; w: number; h: number; kind: Kind }
type Note = { x: number; y: number; taken: boolean }

const rand = (a: number, b: number) => a + Math.random() * (b - a)

/** โหลดรูปตัวละคร (วาดลงเกมเมื่อโหลดเสร็จ) */
export function loadSprite(src: string) {
  return Object.assign(new Image(), { src, decoding: 'async' as const })
}

export class RunnerGame {
  private ctx: CanvasRenderingContext2D
  private raf = 0
  private last = 0
  private running = false

  private t = 0
  private speed = START_SPEED
  private dist = 0
  private notes = 0
  private py = GROUND
  private vy = 0
  private jumps = 0
  private obstacles: Obstacle[] = []
  private noteItems: Note[] = []
  private nextObstacle = 0
  private nextNote = 0

  constructor(
    canvas: HTMLCanvasElement,
    private sprite: HTMLImageElement,
    private onOver: (score: number, seconds: number) => void,
  ) {
    canvas.width = W * SCALE
    canvas.height = H * SCALE
    this.ctx = canvas.getContext('2d')!
    this.reset()
    this.drawWhenLoaded(sprite)
  }

  /** รูปยังโหลดไม่เสร็จ: วาดอีกครั้งเมื่อโหลดเสร็จ (ตอนยังไม่เริ่มเล่น) */
  private drawWhenLoaded(img: HTMLImageElement) {
    this.draw()
    if (!img.complete)
      img.addEventListener('load', () => !this.running && this.sprite === img && this.draw(), { once: true })
  }

  get score() {
    return Math.floor(this.dist / 10) + this.notes * LOGO_POINTS
  }

  setSprite(sprite: HTMLImageElement) {
    this.sprite = sprite
    if (!this.running) this.drawWhenLoaded(sprite)
  }

  reset() {
    this.t = 0
    this.speed = START_SPEED
    this.dist = 0
    this.notes = 0
    this.py = GROUND
    this.vy = 0
    this.jumps = 0
    this.obstacles = []
    this.noteItems = []
    this.nextObstacle = 160
    this.nextNote = 90
  }

  /** กลับไปหน้าเริ่ม: ล้างฉาก วาดตัวละครยืนรอ */
  idle() {
    this.destroy()
    this.reset()
    this.draw()
  }

  start() {
    cancelAnimationFrame(this.raf)
    this.reset()
    this.running = true
    this.last = performance.now()
    this.raf = requestAnimationFrame(this.loop)
  }

  jump() {
    if (!this.running) return
    if (this.jumps === 0) {
      this.vy = JUMP_V
      this.jumps = 1
    } else if (this.jumps === 1) {
      this.vy = DOUBLE_JUMP_V
      this.jumps = 2
    }
  }

  destroy() {
    this.running = false
    cancelAnimationFrame(this.raf)
  }

  private loop = (now: number) => {
    // แท็บถูกซ่อน/เครื่องกระตุก: จำกัด dt ไม่ให้ตัวละครทะลุของ
    const dt = Math.min((now - this.last) / 1000, 1 / 30)
    this.last = now
    this.update(dt)
    this.draw()
    if (this.running) this.raf = requestAnimationFrame(this.loop)
  }

  private update(dt: number) {
    this.t += dt
    this.speed = Math.min(MAX_SPEED, START_SPEED + this.t * SPEED_UP)
    const dx = this.speed * dt
    this.dist += dx

    // กระโดด
    this.vy += GRAVITY * dt
    this.py += this.vy * dt
    if (this.py >= GROUND) {
      this.py = GROUND
      this.vy = 0
      this.jumps = 0
    }

    // สิ่งกีดขวาง
    for (const o of this.obstacles) o.x -= dx
    this.obstacles = this.obstacles.filter((o) => o.x + o.w > -4)
    this.nextObstacle -= dx
    if (this.nextObstacle <= 0) {
      const kinds: Kind[] = this.t < 12 ? ['crate', 'amp'] : ['crate', 'amp', 'stack']
      const kind = kinds[Math.floor(Math.random() * kinds.length)]
      const size = { crate: [12, 12], stack: [12, 22], amp: [18, 15] }[kind]
      this.obstacles.push({ x: W + 4, w: size[0], h: size[1], kind })
      // ยิ่งเร็ว ช่องว่างยิ่งกว้าง จะได้ยังกระโดดทัน
      this.nextObstacle = rand(105, 200) + this.speed * 0.55
    }

    // โลโก้ 4EVE (ลอยสูงกว่าสิ่งกีดขวางเสมอ)
    for (const n of this.noteItems) n.x -= dx
    this.noteItems = this.noteItems.filter((n) => n.x > -LOGO_W - 4 && !n.taken)
    this.nextNote -= dx
    if (this.nextNote <= 0) {
      // ต่ำสุด = สูงกว่าหัวตอนยืนนิดหน่อย (ต้องกระโดดถึงจะได้), สูงสุด = กระโดดชั้นเดียวยังแตะถึง
      const y = Math.round(rand(GROUND - PLAYER_H - 56, GROUND - PLAYER_H - 16))
      const count = 1 + Math.floor(Math.random() * 3)
      for (let i = 0; i < count; i++) this.noteItems.push({ x: W + 4 + i * (LOGO_W + 8), y, taken: false })
      this.nextNote = rand(120, 230)
    }

    // ชน (กล่องชนเล็กกว่าตัวละครนิดหน่อย ให้ไม่หงุดหงิด)
    const x0 = PLAYER_X + 1
    const x1 = PLAYER_X + PLAYER_W - 1
    const y0 = this.py - PLAYER_H + 2
    const y1 = this.py - 1
    for (const o of this.obstacles) {
      if (x1 > o.x + 1 && x0 < o.x + o.w - 1 && y1 > GROUND - o.h + 1) return this.gameOver()
    }
    for (const n of this.noteItems) {
      if (!n.taken && x1 > n.x && x0 < n.x + LOGO_W && y1 > n.y && y0 < n.y + LOGO_H) {
        n.taken = true
        this.notes++
      }
    }
  }

  private gameOver() {
    this.running = false
    cancelAnimationFrame(this.raf)
    this.draw()
    this.onOver(this.score, this.t)
  }

  private draw() {
    const { ctx } = this
    ctx.setTransform(SCALE, 0, 0, SCALE, 0, 0)
    ctx.imageSmoothingEnabled = false
    const wallOff = (this.dist * 0.4) % 44
    const floorOff = this.dist % 32

    // ผนังวอลเปเปอร์ลายทาง + จุด
    ctx.fillStyle = C.wall
    ctx.fillRect(0, 0, W, GROUND)
    for (let x = -wallOff; x < W; x += 44) {
      ctx.fillStyle = C.wallDark
      ctx.fillRect(Math.round(x), 0, 22, GROUND)
      ctx.fillStyle = C.blush
      for (let y = 10; y < GROUND - 24; y += 44) ctx.fillRect(Math.round(x + 33), y, 2, 2)
    }
    // ไฟประดับ
    for (let x = -((this.dist * 0.4) % 18); x < W; x += 18) {
      ctx.fillStyle = C.woodDark
      ctx.fillRect(Math.round(x), 6, 18, 1)
      ctx.fillStyle = C.glow
      ctx.fillRect(Math.round(x + 8), 7, 2, 3)
    }
    // ผนังไม้ครึ่งล่าง
    ctx.fillStyle = C.woodLight
    ctx.fillRect(0, GROUND - 22, W, 22)
    ctx.fillStyle = C.wood
    ctx.fillRect(0, GROUND - 22, W, 2)
    for (let x = -wallOff; x < W; x += 22) {
      ctx.fillStyle = 'rgb(116 80 56 / 0.25)'
      ctx.fillRect(Math.round(x), GROUND - 20, 2, 20)
    }
    // พื้นไม้
    ctx.fillStyle = C.woodLight
    ctx.fillRect(0, GROUND, W, H - GROUND)
    ctx.fillStyle = C.woodDark
    ctx.fillRect(0, GROUND, W, 3)
    ctx.fillStyle = C.wood
    for (let y = GROUND + 9; y < H; y += 7) ctx.fillRect(0, y, W, 1)
    for (let x = -floorOff; x < W; x += 32) {
      ctx.fillRect(Math.round(x), GROUND + 3, 1, 6)
      ctx.fillRect(Math.round(x + 16), GROUND + 10, 1, 6)
    }

    // สิ่งกีดขวาง
    for (const o of this.obstacles) this.drawObstacle(o)

    // โลโก้ 4EVE: ป้ายกระดาษขอบชมพู ลอยขึ้นลงเบา ๆ
    const bob = Math.round(Math.sin(this.t * 6) * 1.5)
    const logoReady = logo?.complete && logo.naturalWidth > 0
    for (const n of this.noteItems) {
      if (n.taken) continue
      const x = Math.round(n.x)
      const y = n.y + bob
      ctx.fillStyle = C.roof
      ctx.fillRect(x - 3, y - 3, LOGO_W + 6, LOGO_H + 6)
      ctx.fillStyle = C.paper
      ctx.fillRect(x - 2, y - 2, LOGO_W + 4, LOGO_H + 4)
      if (logoReady) {
        ctx.imageSmoothingEnabled = true
        ctx.drawImage(logo, LOGO_CROP.x, LOGO_CROP.y, LOGO_CROP.w, LOGO_CROP.h, x, y, LOGO_W, LOGO_H)
        ctx.imageSmoothingEnabled = false
      }
    }

    // ตัวละคร: วิ่งบนพื้น = เด้ง + โยกซ้ายขวา, ลอยกลางอากาศ = เอนไปข้างหน้า
    const onGround = this.py >= GROUND
    const stride = Math.floor(this.t * 10) % 2 === 0
    const step = this.running && onGround && stride ? -1 : 0
    const tilt = !this.running ? 0 : onGround ? (stride ? -0.06 : 0.06) : 0.12
    ctx.fillStyle = 'rgb(74 53 48 / 0.25)'
    const shadowW = onGround ? PLAYER_W + 2 : PLAYER_W - 3
    ctx.fillRect(PLAYER_X + PLAYER_W / 2 - shadowW / 2, GROUND + 1, shadowW, 2)
    if (this.sprite.complete && this.sprite.naturalWidth > 0) {
      ctx.save()
      ctx.imageSmoothingEnabled = true
      ctx.imageSmoothingQuality = 'high'
      // หมุนรอบเท้า
      ctx.translate(PLAYER_X + PLAYER_W / 2, this.py + step)
      ctx.rotate(tilt)
      ctx.drawImage(this.sprite, -PLAYER_W / 2, -PLAYER_H, PLAYER_W, PLAYER_H)
      ctx.restore()
    }

    // คะแนน
    ctx.font = '8px "Press Start 2P", monospace'
    ctx.textBaseline = 'top'
    ctx.textAlign = 'right'
    ctx.fillStyle = C.paper
    ctx.fillText(String(this.score), W - 5, 15)
    ctx.fillStyle = C.ink
    ctx.fillText(String(this.score), W - 6, 14)
  }

  private drawObstacle(o: Obstacle) {
    const { ctx } = this
    const x = Math.round(o.x)
    const top = GROUND - o.h
    if (o.kind === 'amp') {
      ctx.fillStyle = C.ink
      ctx.fillRect(x, top, o.w, o.h)
      ctx.fillStyle = C.roof
      ctx.fillRect(x + 5, top + 4, 8, 8)
      ctx.fillStyle = C.ink
      ctx.fillRect(x + 8, top + 7, 2, 2)
      ctx.fillStyle = C.glow
      ctx.fillRect(x + 2, top + 2, 1, 1)
      return
    }
    // ลังไม้ (stack = ลัง 2 ใบซ้อน)
    const boxes = o.kind === 'stack' ? 2 : 1
    const bh = o.h / boxes
    for (let i = 0; i < boxes; i++) {
      const y = Math.round(top + i * bh)
      ctx.fillStyle = C.woodDark
      ctx.fillRect(x, y, o.w, Math.round(bh))
      ctx.fillStyle = C.wood
      ctx.fillRect(x + 1, y + 1, o.w - 2, Math.round(bh) - 2)
      ctx.fillStyle = C.woodDark
      for (let k = 1; k < o.w - 1; k++) ctx.fillRect(x + k, y + 1 + Math.round(((k - 1) * (bh - 3)) / (o.w - 3)), 1, 1)
    }
  }
}
