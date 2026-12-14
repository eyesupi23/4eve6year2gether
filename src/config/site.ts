/** ข้อมูลหลักของเว็บ แก้ที่ไฟล์นี้ที่เดียว */
export const site = {
  groupName: '4EVE',
  anniversaryYears: 6,
  debutDate: '2020-12-01',
  /** ข้อความใต้ชื่อบ้านในหน้าแรก */
  tagline: 'เลือกประตูแล้วเข้ามาเที่ยวบ้านของพวกเราได้เลย',
  /**
   * ธีมเทศกาลเริ่มต้น: 'christmas' = แต่งบ้านคริสต์มาส (หิมะ ต้นคริสต์มาส หมวกซานต้า), 'none' = ปกติ
   */
  defaultSeason: 'christmas' as 'christmas' | 'none',
  /**
   * แสดงปุ่มเกล็ดหิมะมุมขวาล่างให้ผู้เข้าชมเปิด/ปิดธีมเองไหม
   * false = ซ่อนปุ่ม และทุกคนเห็นตาม defaultSeason
   */
  showSeasonToggle: false as boolean,
} as const

export const NOTE_MAX_LENGTH = 150
/** ความยาวชื่อคนเขียนโน้ต (ไม่บังคับ) */
export const AUTHOR_MAX_LENGTH = 20
/** จำนวนสติกเกอร์กิมมิกที่แปะมุมโน้ตได้ (ซ้ายบน / ขวาล่าง) */
export const NOTE_STICKER_MAX = 2
/** จำนวนโน้ตที่โหลดต่อครั้ง (เลื่อนลงสุดกระดานจะโหลดหน้าถัดไปเอง) */
export const NOTES_PAGE_SIZE = 24
/** ความยาวคำพูดใน bubble ของเมมเบอร์หน้าแรก (สั้น ๆ จะได้ไม่บังฉาก) */
export const QUOTE_MAX_LENGTH = 30

/** เกม FEVE RUN: เก็บกี่อันดับ */
export const RUN_TOP_SIZE = 10
/** เกม FEVE RUN: ความยาวชื่อในตารางอันดับ */
export const RUN_NAME_MAX_LENGTH = 12
