// @ts-check
/**
 * สแกนรูปใน public/gallery ให้อัตโนมัติ แล้วส่งออกเป็นโมดูล `virtual:gallery`
 *   - public/gallery/con/con1.webp, con2.webp, ...   → conPhotos  (เรียงตามเลข)
 *   - public/gallery/4eve1.webp, 4eve2.webp, ...      → wallPhotos (เรียงตามเลข)
 * วางไฟล์ใหม่ลงโฟลเดอร์ได้เลย ไม่ต้องแก้โค้ด (ขนาดรูป w / h อ่านจากไฟล์ .webp ให้เอง)
 */
import { readdirSync, readFileSync, existsSync } from 'node:fs'
import { join, resolve } from 'node:path'

const ID = 'virtual:gallery'
const RESOLVED = '\0' + ID
const IMG = /\.(webp|jpe?g|png|avif)$/i

/** อ่านขนาดรูปจากหัวไฟล์ webp (ไฟล์ชนิดอื่นปล่อยให้เว็บวัดเองตอนโหลด) */
function webpSize(file) {
  const b = readFileSync(file)
  if (b.length < 30 || b.toString('ascii', 0, 4) !== 'RIFF' || b.toString('ascii', 8, 12) !== 'WEBP') return null
  const chunk = b.toString('ascii', 12, 16)
  if (chunk === 'VP8 ') return { w: b.readUInt16LE(26) & 0x3fff, h: b.readUInt16LE(28) & 0x3fff }
  if (chunk === 'VP8L') {
    const [b0, b1, b2, b3] = [b[21], b[22], b[23], b[24]]
    return { w: 1 + (((b1 & 0x3f) << 8) | b0), h: 1 + (((b3 & 0xf) << 10) | (b2 << 2) | ((b1 & 0xc0) >> 6)) }
  }
  if (chunk === 'VP8X') return { w: 1 + b.readUIntLE(24, 3), h: 1 + b.readUIntLE(27, 3) }
  return null
}

/** ไฟล์ที่ชื่อขึ้นต้นด้วย prefix ตามด้วยเลข เรียงตามเลข */
function scan(dir, urlBase, prefix, alt) {
  if (!existsSync(dir)) return []
  const re = new RegExp(`^${prefix}(\\d+)\\.`, 'i')
  return readdirSync(dir)
    .filter((f) => IMG.test(f) && re.test(f))
    .map((f) => ({ f, n: Number(re.exec(f)?.[1]) }))
    .sort((a, b) => a.n - b.n)
    .map(({ f, n }) => {
      const size = /\.webp$/i.test(f) ? webpSize(join(dir, f)) : null
      return { id: `${prefix}${n}`.toLowerCase(), src: `${urlBase}/${f}`, alt: `${alt} ${n}`, ...size }
    })
}

/** @returns {import('vite').Plugin} */
export default function galleryPlugin() {
  let root = process.cwd()
  const galleryDir = () => resolve(root, 'public/gallery')

  return {
    name: 'gallery-manifest',
    configResolved(c) {
      root = c.root
    },
    resolveId(id) {
      if (id === ID) return RESOLVED
    },
    load(id) {
      if (id !== RESOLVED) return
      const dir = galleryDir()
      const conPhotos = scan(join(dir, 'con'), '/gallery/con', 'con', 'รูปคอนเสิร์ต')
      const wallPhotos = scan(dir, '/gallery', '4eve', 'รูป 4EVE')
      return `export const conPhotos = ${JSON.stringify(conPhotos)}\nexport const wallPhotos = ${JSON.stringify(wallPhotos)}\n`
    },
    configureServer(server) {
      // ระหว่าง npm run dev: เพิ่ม/ลบรูปแล้วหน้าเว็บอัปเดตเอง
      server.watcher.add(galleryDir())
      const refresh = (file) => {
        if (!file.startsWith(galleryDir()) || !IMG.test(file)) return
        const mod = server.moduleGraph.getModuleById(RESOLVED)
        if (mod) server.moduleGraph.invalidateModule(mod)
        server.ws.send({ type: 'full-reload' })
      }
      server.watcher.on('add', refresh)
      server.watcher.on('unlink', refresh)
    },
  }
}
