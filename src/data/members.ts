/**
 * ตัวละคร 8-bit ของเมมเบอร์ที่นั่งร้องเพลงกลางโถงบ้าน (เรียงตามลำดับ)
 * แก้ชื่อ / ทรงผม / สีผม / สีชุด / ของประจำตัว ได้ที่นี่
 * (สีชุดเลือกให้ตัดกับของที่ถือ จะได้มองเห็นของชัด)
 */
export type HairStyle = 'bob' | 'ponytail' | 'twin' | 'long' | 'bun' | 'straight' | 'wavy'
export type ItemName = 'sun' | 'sunflower' | 'dino' | 'rose' | 'banana' | 'peach' | 'bunny'

export type Member = {
  id: string
  name: string
  hairStyle: HairStyle
  hair: string
  outfit: string
  /** ของประจำตัว (กิมมิก) ที่กอดไว้ตรงหน้า */
  item: ItemName
  /** ชื่อกิมมิกสำหรับ screen reader / tooltip */
  itemLabel: string
  /** สีผิว (ไม่ใส่ = ค่าเริ่มต้น) */
  skin?: string
  /** ไฟล์เสียงใน public/voice/ (.m4a เบา ๆ) กดไอค่อนลำโพงใต้ตัวละครเพื่อฟัง */
  voice?: string
  /** รูปตัวละครในเกม FEVE RUN (public/game/) */
  gameSprite?: string
  /** คำบรรยายตอนเลือกตัวละครในเกม FEVE RUN (สั้น ๆ) ขึ้นบรรทัดใหม่ด้วย <br/> หรือ \n */
  gameBio?: string
  /** รูปพิเศษ โชว์ใต้จอเกม FEVE RUN ตลอดที่เลือกคนนี้ (ไม่ใส่ = ไม่มี) */
  gameExtra?: string
}

export const members: Member[] = [
  { id: 'm1', name: 'Mind', hairStyle: 'bob', hair: '#2f292b', outfit: '#a9bccd', item: 'sun', itemLabel: 'M', voice: '/voice/mind.m4a', gameSprite: '/game/mind.webp', gameBio: 'อะไรไม่รู้ แต่xไม่ใช่ป้าแก่!!' },
  { id: 'm2', name: 'Jorin', hairStyle: 'ponytail', hair: '#7d3a38', outfit: '#b3c4a4', item: 'sunflower', itemLabel: 'J', voice: '/voice/jorin.m4a', gameSprite: '/game/jorin.webp', gameBio: 'Introvert แต่<br/> พี่ๆ รู้จัก 4EVE มั้ย!!' },
  { id: 'm3', name: 'Taaom', hairStyle: 'twin', hair: '#c9644f', outfit: '#efe0c2', item: 'dino', itemLabel: 'TA', voice: '/voice/taaom.m4a', gameSprite: '/game/taaom.webp', gameBio: 'ไปคับเมียยยยยย!!!' },
  { id: 'm4', name: 'Hannah', hairStyle: 'long', hair: '#dbb766', outfit: '#c3b8d6', item: 'rose', itemLabel: 'HN', voice: '/voice/hannah.m4a', gameSprite: '/game/hannah.webp', gameBio: 'มาแน่ดอกเตอร์ <br/>ลุยเลยนะแม่นะ!!' },
  { id: 'm5', name: 'Fai', hairStyle: 'bun', hair: '#2f292b', outfit: '#d9a8a4', item: 'banana', itemLabel: 'F', voice: '/voice/fai.m4a', gameSprite: '/game/fai.webp', gameBio: 'โอ้ที่รักช่วยใจเย็นๆ ก่อน!!' },
  { id: 'm6', name: 'Punch', hairStyle: 'straight', hair: '#2a2527', outfit: '#a7c0b8', item: 'peach', itemLabel: 'P', voice: '/voice/punch.m4a', gameSprite: '/game/punch.webp', gameBio: 'ไลอ้อนควีน <br/> 4 กุมภานี้ในโรงภาพยนตร์!!' },
  { id: 'm7', name: 'Aheye', hairStyle: 'wavy', hair: '#352c2f', outfit: '#c9a3b4', item: 'bunny', itemLabel: 'AE', voice: '/voice/aheye.m4a', gameSprite: '/game/aheye.webp', gameBio: 'แล้วฮัมมัยหน้าม้านู๋วเปนอย่างนี้งู้ววอ๊าา!!' },
]
