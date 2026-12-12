/**
 * ห้องวันเดบิวต์ (แกลเลอรีติดผนัง) — ไฟล์รูปอยู่ที่ public/gallery
 *   member/  รูปเมมเบอร์ (กำหนดลำดับ + ชื่อเองด้านล่าง)
 *   con/     รูปคอนเสิร์ต con1.webp, con2.webp, ... (ดึงอัตโนมัติ เรียงตามเลข)
 *   4eve1.webp, 4eve2.webp, ...  รูปอื่น ๆ (ดึงอัตโนมัติ เรียงตามเลข)
 * เพิ่มรูป con / 4eve แค่วางไฟล์ลงโฟลเดอร์ ไม่ต้องแก้โค้ด (เลขข้ามได้ ไม่ต้องเรียงติดกัน)
 * w / h = ขนาดรูปจริง (พิกเซล) ใช้จัดกรอบให้พอดีโดยไม่ครอปรูป
 * ถ้าไม่ใส่ w / h เว็บจะวัดเองตอนรูปโหลดเสร็จ (แต่ใส่ไว้ดีกว่า หน้าจะไม่กระตุก)
 */
export type GalleryPhoto = {
  id: string;
  src: string;
  alt: string;
  w?: number;
  h?: number;
  /** ข้อความบนป้ายใต้กรอบ (ไม่ใส่ก็ได้) */
  caption?: string;
};

/**
 * คลิปวิดีโอด้านบนสุดของห้อง (ใส่ youtube หรือ src อย่างใดอย่างหนึ่ง ไม่ใส่ = ขึ้นจอ "เร็ว ๆ นี้")
 * - youtube: วางลิงก์ YouTube ได้ทั้งลิงก์ (แนะนำตั้งเป็น Unlisted) หรือใส่แค่ id ก็ได้
 *     เช่น 'https://www.youtube.com/watch?v=xxxxxxxxxxx' / 'https://youtu.be/xxxxxxxxxxx'
 * - src: ไฟล์ .mp4 ใน public/ เช่น '/video/debut.mp4' (แนะนำ 720p ไม่เกิน ~25 MB)
 * - start / end: เวลาเริ่ม / เวลาจบ ใส่เป็น '1:30' หรือ '1:02:15' หรือเป็นวินาที เช่น 90 (ไม่ใส่ = เล่นตั้งแต่ต้นจนจบ)
 *     ถ้าลิงก์ YouTube มี &t=... อยู่แล้ว และไม่ได้ใส่ start จะใช้เวลาจากลิงก์
 * - poster: รูปหน้าปกก่อนกดเล่น (ไม่ใส่ก็ได้ YouTube จะใช้รูปปกของคลิปให้)
 */
export type DebutVideo = {
  title: string;
  youtube?: string;
  src?: string;
  start?: string | number;
  end?: string | number;
  poster?: string;
};

export const debutVideo: DebutVideo = {
  title: "4EVE Girl Group | FINAL DEBUT",
  youtube: "https://youtu.be/Uo4FXbduHgQ",
  start: "53:53",
  // end: '56:30', // ใส่ถ้าอยากให้หยุดเอง
};

/** รูปเมมเบอร์ 2 แถวบนสุด (แถวแรก 3 คน แถวสอง 4 คน ตามลำดับนี้) */
export const portraitRows: GalleryPhoto[][] = [
  [
    {
      id: "aheye",
      src: "/gallery/member/aheye.webp",
      alt: "Aheye",
      caption: "Aheye",
      w: 300,
      h: 300,
    },
    {
      id: "taaom",
      src: "/gallery/member/taaom.webp",
      alt: "Taaom",
      caption: "Taaom",
      w: 300,
      h: 300,
    },
    {
      id: "mind",
      src: "/gallery/member/mind.webp",
      alt: "Mind",
      caption: "Mind",
      w: 300,
      h: 300,
    },
  ],
  [
    {
      id: "hannah",
      src: "/gallery/member/hannah.webp",
      alt: "Hannah",
      caption: "Hannah",
      w: 300,
      h: 300,
    },
    {
      id: "fai",
      src: "/gallery/member/fai.webp",
      alt: "Fai",
      caption: "Fai",
      w: 300,
      h: 300,
    },
    {
      id: "jorin",
      src: "/gallery/member/jorin.webp",
      alt: "Jorin",
      caption: "Jorin",
      w: 300,
      h: 300,
    },
    {
      id: "punch",
      src: "/gallery/member/punch.webp",
      alt: "Punch",
      caption: "Punch",
      w: 300,
      h: 300,
    },
  ],
];

/** รูปคอนเสิร์ต (public/gallery/con) และรูปอื่น ๆ (public/gallery/4eveN.webp) — สแกนจากโฟลเดอร์อัตโนมัติ */
export { conPhotos, wallPhotos } from "virtual:gallery";

/**
 * กระดานข้อความท้ายทางเดิน (ก่อนประตูกลับโถง)
 * - title: หัวกระดาน
 * - message: ข้อความยาวได้เลย ขึ้นบรรทัดใหม่ / เว้นบรรทัดว่างตามที่พิมพ์ไว้ (ยาวเกินกระดานจะเลื่อนอ่านในกระดานได้ และกด "อ่านเต็ม ๆ" ได้)
 * - from: ลงชื่อท้ายข้อความ (ไม่ใส่ก็ได้)
 * ไม่อยากให้มีกระดาน: ใส่ message เป็น '' (ว่าง)
 */
export const closingBoard: { title: string; message: string; from?: string } = {
  title: "❀ 4EVE ❀",
  message: `เรื่องราวมากมายเกิดขึ้นตลอด 6 ปีที่ผ่านมา
วันนี้ได้รู้แล้วว่าสิ่งที่ใช้เก็บความทรงจำทั้งหมด ไม่ได้อยู่ในไดรฟ์หรืออุปกรณ์เครื่องไหนเลย

แต่ความทรงจำเกี่ยวกับ 4EVE ถูกเก็บรักษาไว้อย่างดีในที่แห่งหนึ่ง

ที่แห่งนั้นเรียกว่า ˗ˋˏ★ˎˊ˗ ฟอร์อาย ˗ˋˏ★ˎˊ˗

ขอบคุณรูปจากฟอร์อายทุกคนที่ทำให้ห้องๆ นี้กว้างขึ้นและเต็มไปด้วยความทรงจำของพวกก้อนทั้ง 7 นะคะ
`,
  from: "𐔌՞ ܸ.ˬ.ܸ՞𐦯 ♡ ♡ ♡ ♡ ♡ ♡ ♡",
};
