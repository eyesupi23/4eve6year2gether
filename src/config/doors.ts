/**
 * ล็อก / ปลดล็อกประตูห้อง แก้ที่ไฟล์นี้ที่เดียว
 *
 * true  = ล็อก: ประตูมีรูปแม่กุญแจ กดเข้าไม่ได้
 *         และถ้าพิมพ์ลิงก์ห้องตรง ๆ จะเจอหน้า "ห้องนี้ยังไม่เปิด"
 * false = เปิดให้เข้าได้ตามปกติ
 */
export const doorLocks = {
  /** ห้องในโถงบ้าน */
  debut: false, // DAY ONE
  board: false, // TO...4EVE (กระดานข้อความ)
  songs: false, // Music Room
  trophy: false, // TROPHY ROOM
  game: false, // GAME ROOM (ล็อกตรงนี้ = เข้าห้องเกมไม่ได้ทั้งหมด)

  /** ห้องเกมข้างใน GAME ROOM */
  'game/quiz': false, // แฟนพันธุ์แท้ 4EVE
  'game/run': false, // ฟีฟ วิ่ง ฟีฟ!
}

/**
 * ล็อกฟีเจอร์อื่น ๆ ในบ้าน
 * true = ปิด, false = เปิดให้ใช้ได้
 */
export const featureLocks = {
  /** กดตัวศิลปินในโถงบ้านแล้วเขียนคำพูด (ล็อกแล้วยังเห็นคำพูดเดิมในบับเบิลตามปกติ) */
  memberQuotes: false,
}

export type DoorKey = keyof typeof doorLocks

/** ล็อกอยู่ไหม: ห้องย่อยจะล็อกด้วยถ้าห้องแม่ล็อก (เช่น game ล็อก → game/quiz ล็อก) */
export function isLocked(key: string): boolean {
  const locks = doorLocks as Record<string, boolean>
  const parent = key.split('/')[0]
  return Boolean(locks[parent] || locks[key])
}
