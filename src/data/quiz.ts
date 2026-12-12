/**
 * ชุดคำถามห้องเกมตอบคำถาม (ห้องเกม → ประตู QUIZ)
 *
 * แต่ละข้อมี 4 แบบ (type):
 * - 'text'  อ่านคำถามแล้วเลือกช้อย
 * - 'image' ดูรูปแล้วตอบ             → ใส่ media เป็น path รูป
 * - 'video' ดูคลิปแล้วตอบ            → ใส่ media เป็น path คลิป
 * - 'audio' ฟังเสียง (จากคลิป) แล้วตอบ → ใส่ media เป็น path คลิปหรือไฟล์เสียง (จะไม่โชว์ภาพ มีแค่เสียง)
 *
 * ช่องอื่น ๆ
 * - question: คำถาม
 * - choices:  ตัวเลือก 2–4 ข้อ
 * - answer:   ข้อที่ถูก นับจาก 1 (ช้อยแรก = 1, ช้อยที่สอง = 2, … ช้อยที่สี่ = 4)
 * - start / end (ไม่ใส่ก็ได้): เล่นคลิปเฉพาะช่วง หน่วยวินาที เช่น start: 12, end: 18
 * - explain (ไม่ใส่ก็ได้): ข้อความเฉลยที่โชว์หลังตอบ
 *
 * ไฟล์รูป/คลิป วางไว้ใน public/quiz/ แล้วใส่ media: '/quiz/ชื่อไฟล์'
 * แนะนำให้ไฟล์เบา:
 * - รูป: .webp หรือ .jpg กว้างไม่เกิน ~1000px (ประมาณ 100–200KB)
 * - คลิป: .mp4 (H.264 + เสียง AAC) ความละเอียด 480p ยาว 5–15 วิ (ประมาณ 1–3MB)
 *   ไม่แนะนำ .mov เพราะ Firefox / Android บางเครื่องเล่นไม่ได้
 * - เสียงล้วน: .m4a หรือ .mp3 (เบากว่าคลิปมาก)
 */
export type QuizType = "text" | "image" | "video" | "audio";

export type QuizQuestion = {
  type: QuizType;
  question: string;
  choices: string[];
  /** ข้อที่ถูก 1–4 (ช้อยแรก = 1) */
  answer: number;
  media?: string;
  start?: number;
  end?: number;
  explain?: string;
};

/** จำนวนข้อต่อรอบที่ให้เลือกตอนเริ่มเกม (มีปุ่ม "ทั้งหมด" ให้อีกปุ่มเสมอ) */
export const quizRoundSizes: number[] = [];

/** ตัวอย่างข้อละแบบ: ลบแล้วใส่ชุดคำถามจริงแทนได้เลย */
export const quizQuestions: QuizQuestion[] = [
  {
    type: "text",
    question: "4EVE มีเมมเบอร์กี่คน?",
    choices: ["5 คน", "6 คน", "7 คน", "8 คน"],
    answer: 3,
  },
  {
    type: "text",
    question: "วันเดบิวต์ 4EVE อย่างเป็นทางการ",
    choices: [
      "23 ธันวาคม 2560",
      "23 พฤศจิกายน 2563",
      "23 ธันวาคม 2562",
      "23 ธันวาคม 2563",
    ],
    answer: 4,
  },
  {
    type: "text",
    question: "ถ้าอ๊ะอายใบ้ว่า 'ต้มยำปลากระป๋อง' แฮนน่าจะตอบว่า...",
    choices: [
      "ตำยำปลากระแป๋ง!",
      "ต้มยำปลากระป๋อง!",
      "ส้มตำปลากระแป๋ง!",
      "ส้มตำปลากระป๋อง!",
    ],
    answer: 3,
  },
  {
    type: "text",
    question:
      "'ฉันนั้นควรต้อง___ที่คิดถึงกัน หรือว่าควรเสียใจที่เธอทำกับฉัน' จงเติมคำในช่องว่าง",
    choices: ["ใจดี", "ดีใจ", "มีใจ", "หัวใจ"],
    answer: 2,
  },
  {
    type: "text",
    question:
      "'ไม่ต้องพูดว่ารัก ถ้ายังไม่มั่นใจ ไม่ต้องให้_____ ก็ฉันไม่เหมือนใคร' จงเติมคำในช่องว่าง",
    choices: ["ดอกไม้ไฟ", "แจกัน", "ดอกไม้", "ต้นไม้"],
    answer: 3,
  },
  {
    type: "text",
    question:
      "'แล้วทันใดนั้น โทรศัพท์มันก็แจ้งเตือน เป็นข้อความ ที่_______ต่อหัวใจ' จงเติมคำในช่องว่าง",
    choices: ["หวั่นเตือน", "ตะเตือน", "สั่นเตือน", "สะเทือน"],
    answer: 4,
  },
  {
    type: "text",
    question:
      "'Oh my Oh มัน Love เลยเธอ แบบเธอฉันไม่เคยเจอ ถ้าไม่เจอมันเบลอ อยากจะขอไปเป็น________' จงเติมคำในช่องว่าง",
    choices: ["Your Girl", "Your Boy", "Your Love", "Your Mom"],
    answer: 1,
  },
  {
    type: "text",
    question: "ชื่อ-นามสกุลของใครผิด",
    choices: [
      "อาทิตยา ตรีบุดารักษ์",
      "เบญญาภา อุ่นจิตร",
      "กรณิศ เล้าสุบินประเสริฐ",
      "โจริญ นิลสยาม",
    ],
    answer: 4,
  },
  {
    type: "text",
    question: "วันที่ 9 มิถุนายน พ.ศ. 2548 เป็นวันเกิดของเมมเบอร์คนใด",
    choices: ["Mind", "Fai", "Aheye", "Hannah"],
    answer: 3,
  },
  {
    type: "text",
    question: "ในเพลง ติดแก(ลม) Glamour Girl มีคำว่า 'ติด Glam' ทั้งหมดกี่คำ",
    choices: ["13", "15", "17", "19"],
    answer: 2,
  },
  {
    type: "image",
    question: "คำใบ้บนหัวของพันช์คือคำว่าอะไร",
    media: "/quiz/image1.webp",
    choices: ["HARRY POTTER", "WAII", "LISA", "DORAEMON"],
    answer: 4,
  },
  {
    type: "image",
    question: "เงาในรูปเป็นเงาของใคร",
    media: "/quiz/image2.webp",
    choices: ["Aheye + Punch", "Fai + Jorin", "Jorin + Hannah", "Mind + Taaom"],
    answer: 3,
  },
  {
    type: "image",
    question: "เรื่องนี้มีชื่อเรื่องว่าอะไร",
    media: "/quiz/image3.webp",
    choices: [
      "คุณหมอมีแฟนหรือยัง",
      "ชีวิตเพื่อชาติ รักนี้เพื่อเธอ",
      "ชีวิตนี้ กินอิ่มก็พอแล้ว",
      "รักนี้เพื่อเธอ ชีวิตเพื่อชาติ",
    ],
    answer: 2,
  },
  {
    type: "image",
    question: "จากรูป สัญลักษณ์ของใครผิดจากของจริง",
    media: "/quiz/image4.webp",
    choices: ["Taaom + Jorin", "Mind + Hannah", "Taaom + Fai", "Punch + Aheye"],
    answer: 1,
  },
  {
    type: "image",
    question: "คำใบ้บนหัวของฝ้ายคือคำว่าอะไร",
    media: "/quiz/image5.webp",
    choices: ["โนบิตะ", "ตาออม", "มายด์", "โคนันคุง"],
    answer: 4,
  },
  {
    type: "video",
    question: "ในคลิปนี้คือเพลงอะไร",
    media: "/quiz/vdo1.mp4",
    choices: ["4EVER", "Booty Bomb", "BOMB!", "MY CHAINZ"],
    answer: 3,
  },
  {
    type: "video",
    question: "ในคลิปนี้คือเพลงอะไร",
    media: "/quiz/vdo2.mp4",
    choices: [
      "Woh oh oh",
      "Girls Like Me",
      "Boys Love Girls",
      "Too Perfect for You (สวย เริ่ด เชิด)",
    ],
    answer: 4,
  },
  {
    type: "video",
    question: "ในคลิปนี้คือเพลงอะไร",
    media: "/quiz/vdo3.mp4",
    choices: ["I Like Boys", "Like You", "Girls Like Me", "LIKE A BLING"],
    answer: 1,
  },
  {
    type: "video",
    question: "ในคลิปนี้คือเพลงอะไร",
    media: "/quiz/vdo4.mp4",
    choices: ["กักกั๊ก (GUGGUG)", "VROOM VROOM", "Snooze", "MY CHAINZ"],
    answer: 2,
  },
  {
    type: "video",
    question: "ในคลิปนี้คือเพลงอะไร",
    media: "/quiz/vdo5.mp4",
    choices: ["เปิ๊ดสะก๊าด", "Jackpot", "Keep a Secret", "มีอีกไหม"],
    answer: 3,
  },
  {
    type: "audio",
    question: "เสียงที่ฟังคือเพลงอะไร",
    media: "/quiz/rec1.mp4",
    choices: [
      "วันแรกของวันที่เหลือ",
      "CASUAL",
      "วัดป่ะหล่ะ? (TEST ME)",
      "ที่ปรึกษา",
    ],
    answer: 1,
    explain: "",
  },
  {
    type: "audio",
    question: "เสียงที่ฟังคือเพลงอะไร",
    media: "/quiz/rec2.mp4",
    choices: [
      "หยดน้ำตา (Tears)",
      "ไปล้อเล่นไกลๆ (Not Kidding)",
      "สิ่งเล็กน้อย (LESS IS MORE)",
      "ข้อยกเว้น (Exeptional)",
    ],
    answer: 4,
    explain: "",
  },
  {
    type: "audio",
    question: "เสียงที่ฟังคือเพลงอะไร",
    media: "/quiz/rec3.mp4",
    choices: [
      "วันแรกของวันที่เหลือ",
      "Trick or Treat",
      "Nobody's Perfect",
      "NO ONE",
    ],
    answer: 3,
    explain: "",
  },
  {
    type: "audio",
    question: "เสียงที่ฟังคือเพลงอะไร",
    media: "/quiz/rec4.mp4",
    choices: ["กักกั๊ก (GUGGUG)", "4EVER", "NO ONE", "วันแรกของวันที่เหลือ"],
    answer: 1,
    explain: "",
  },
  {
    type: "audio",
    question: "เสียงที่ฟังคือเพลงอะไร",
    media: "/quiz/rec5.mp4",
    choices: [
      "Boutchya",
      "Too Perfect for You (สวย เริ่ด เชิด)",
      "กักกั๊ก (GUGGUG)",
      "ไปล้อเล่นไกลๆ (Not Kidding)",
    ],
    answer: 1,
    explain: "",
  },
];
