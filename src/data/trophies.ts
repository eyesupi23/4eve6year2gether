/**
 * ห้องถ้วยรางวัล — เรียงตามลำดับในรายการนี้ (ซ้าย → ขวา)
 *
 * - event: ชื่องาน/เวที เช่น 'KAZZ Awards 2021'
 * - award: ชื่อรางวัล เช่น 'Shining Star of the Year'
 * - work:  ผลงานที่ได้รางวัล ถ้าเป็นรางวัลของวงใส่ '4EVE' ถ้าเป็นของเพลงใส่ชื่อเพลง
 * - trophy (ไม่ใส่ก็ได้): หน้าตาถ้วย 'cup' ถ้วย / 'star' ดาว / 'mic' ไมค์ / 'heart' หัวใจ / 'crown' มงกุฎ / 'note' โน้ตเพลง
 * - metal  (ไม่ใส่ก็ได้): สีถ้วย 'gold' ทอง / 'silver' เงิน / 'rose' ชมพูทอง
 *   ไม่ใส่ trophy / metal เว็บจะสลับแบบให้เองตามลำดับ
 */
export type TrophyShape = 'cup' | 'star' | 'mic' | 'heart' | 'crown' | 'note'
export type TrophyMetal = 'gold' | 'silver' | 'rose'

export type Trophy = {
  event: string
  award: string
  work: string
  trophy?: TrophyShape
  metal?: TrophyMetal
}

export const trophies: Trophy[] = [
  { event: 'KAZZ Awards 2021', award: 'Shining Star of the Year', work: '4EVE' },
  { event: 'Mellow POP', award: 'Music of the Month (มกราคม)', work: 'ภาพหลอน' },
  { event: 'Fever Awards 2021', award: 'Girl Group Fever 2021', work: '4EVE' },
  { event: 'JOOX Thailand Music Awards 2022', award: 'Best New Artist', work: '4EVE' },
  { event: 'MAYA Entertain Awards 2022', award: 'Female Artist of the Year', work: '4EVE' },
  { event: 'TOTY Music Awards 2021', award: 'Best Music of the Year', work: 'วัดปะหล่ะ? (TEST ME)' },
  { event: 'TOTY Music Awards 2021', award: 'Best Music of the Year: Female Group', work: 'วัดปะหล่ะ? (TEST ME)' },
  { event: 'TikTok Awards Thailand 2022', award: 'Artist of the Year', work: '4EVE' },

  { event: 'Sanook Sudjud Awards 2022', award: 'T-POP Artist of the Year', work: '4EVE' },
  { event: 'Thailand Social Awards ครั้งที่ 11', award: 'Best Creator Performance on Social Media: Group Artist', work: '4EVE' },
  { event: 'The Guitar Mag Awards 2023', award: 'Best Group of the Year', work: '4EVE' },
  { event: 'TOTY Music Awards 2022', award: 'Best Music of the Year: Female Group', work: 'ข้อยกเว้น (Exceptional)' },
  { event: 'Siamrath Online Awards 2023', award: 'Popular Female Idol Group', work: '4EVE' },
  { event: 'Nakaraj Awards ครั้งที่ 6', award: 'Popular Singer of the Year', work: '4EVE' },

  { event: 'Sanook Sudjud Awards 2023', award: 'T-POP Artist of the Year', work: '4EVE' },
  { event: 'Thailand Social Awards ครั้งที่ 12', award: 'Best Creator Performance on Social Media: Boy Band & Girl Group', work: '4EVE' },
  { event: 'The Guitar Mag Awards 2024', award: 'Best Girl Group of the Year', work: '4EVE' },
  { event: 'TOTY Music Awards 2023', award: 'Best Music of the Year', work: 'หยดน้ำตา (TEARS)' },
  { event: 'TOTY Music Awards 2023', award: 'Best Music of the Year: Female Group', work: 'หยดน้ำตา (TEARS)' },
  { event: 'Komchadluek Awards ครั้งที่ 20', award: 'Best T-POP', work: 'หยดน้ำตา (TEARS)' },
  { event: 'NineEntertain Awards 2024', award: 'Artist Group of the Year', work: '4EVE' },
  { event: 'Thailand Headlines Person of the Year Awards 2024', award: 'The Most Popular Thai Girl Group Among Chinese', work: '4EVE' },

  { event: 'Thailand Social Awards ครั้งที่ 13', award: 'Best Creator Performance on Social Media: Girl Group', work: '4EVE' },
  { event: 'The Guitar Mag Awards 2025', award: 'Best Girl Group of the Year', work: '4EVE' },
  { event: 'TOTY Music Awards 2024', award: 'The Most Popular Female Group of the Year', work: 'Hot2Hot' },
  { event: 'Komchadluek Awards ครั้งที่ 21', award: 'Best T-POP', work: 'Hot2Hot' },
  { event: 'The Viral Hits Awards 2024', award: 'Best Female Group Artist of the Year', work: '4EVE' },
  { event: 'TOTY Music Awards 2025', award: 'The Most Popular Female Group of the Year', work: '4EVE' },
  { event: 'TOTY Music Awards 2025', award: 'The Most Popular Group Performance of the Year', work: '4EVE' },
  { event: 'TOTY Music Awards 2025', award: 'The Best Pop Artist of the Year', work: '4EVE' },
  { event: 'TOTY Music Awards 2025', award: 'The Best Group Artist of the Year', work: '4EVE' },

  { event: 'Thailand Social Awards ครั้งที่ 14', award: 'Best Entertainment Figures Performance on Social Media: Girl Group', work: '4EVE' },
  { event: 'The Guitar Mag Awards 2026', award: 'Best Girl Group of the Year', work: '4EVE' },
  { event: 'Komchadluek Awards ครั้งที่ 22', award: 'Best Female T-POP Artist', work: 'Snooze' },
]

/**
 * เพลงประจำห้องถ้วยรางวัล (เล่นวนเพลงเดียว) — กดเข้าห้องแล้วเล่นพร้อมเสียง
 * - youtube: ลิงก์ YouTube (ใส่ '' = ไม่มีเพลง ไม่มีหน้าต่างต้อนรับ)
 * - title: ชื่อเพลงบนป้ายใต้ทีวี (ไม่ใส่ก็ได้)
 * - start: เริ่มเล่นที่เวลาไหน เช่น '0:15' (ไม่ใส่ = ตั้งแต่ต้น)
 */
export const trophyMusic: { youtube: string; title?: string; start?: string | number } = {
  youtube: 'https://youtu.be/2_fvQdhzOHM?si=Iw_eEv9R_phv6L5Y',
  title: '',
  start: '0:16',
}
