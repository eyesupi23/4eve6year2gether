import type { GalleryPhoto } from "../../data/debutGallery";
import { ratioOf } from "./WallFrame";

/**
 * จัดรูปบนผนังทางเดินยาว (แนวนอน) แบบ "แขวนเต็มผนัง" เล็กบ้างใหญ่บ้าง
 * ผนังถูกแบ่งเป็นคอลัมน์ต่อกันไปทางขวา แต่ละคอลัมน์มีรูป 1–3 รูปเรียงบน-ล่าง
 * ใช้เลขสุ่มแบบคงที่ (seed) ทุกคนจะเห็นผนังหน้าตาเดียวกัน และรีเฟรชแล้วไม่สลับที่
 */

export type Slot = { photo: GalleryPhoto; index: number; width: number };
export type Column =
  | {
      kind: "photos";
      key: string;
      slots: Slot[];
      align: "start" | "center" | "end";
      gap: number;
      width: number;
      decor?: "plant" | "tree";
    }
  | { kind: "members"; key: string; slots: Slot[]; width: number }
  | {
      kind: "sign";
      key: string;
      title: string;
      subtitle?: string;
      width: number;
    }
  | { kind: "video"; key: string; width: number }
  | { kind: "intro"; key: string; width: number }
  | { kind: "board"; key: string; width: number };

/** เลขสุ่มคงที่ (mulberry32) */
function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type Sizes = {
  /** ความสูงพื้นที่แขวนรูปบนผนัง (px) */
  wallH: number;
  /** ความกว้างจอ (px) ใช้จำกัดไม่ให้รูปกว้างเกินจอ */
  viewW: number;
};

/** ความหนากรอบ + passe-partout รวมสองฝั่ง (px) ตรงกับ padding ใน WallFrame: จอ < 640 = 32, จอ ≥ 640 (sm) = 44 */
const chromeOf = (viewW: number) => (viewW >= 640 ? 44 : 32);
/** ตะปู + ระยะห่างใต้ตะปู (px) */
const NAIL = 12;
/** ป้ายชื่อใต้รูปเมมเบอร์ (px) */
const PLAQUE = 30;
/** รูปเล็กสุดที่ยังดูรู้เรื่อง ถ้าซ้อนหลายรูปแล้วเล็กกว่านี้ จะไม่ซ้อน */
const MIN_IMG = 64;

export function buildCorridor(
  sections: {
    key: string;
    title: string;
    subtitle?: string;
    photos: GalleryPhoto[];
    startIndex: number;
    row?: boolean;
  }[],
  portraits: GalleryPhoto[],
  hasVideo: boolean,
  { wallH, viewW }: Sizes,
  hasBoard = false,
): PlacedColumn[] {
  const chrome = chromeOf(viewW);
  const nail = NAIL;
  /** ความสูงรูปที่ใส่ได้จริงเมื่อซ้อน n รูป (ไม่ให้ล้นผนังลงพื้น) */
  const room = (n: number, gap: number) =>
    (wallH - n * (chrome + nail) - (n - 1) * gap) / n;
  const narrow = viewW < 640;
  // มือถือ: รูปเล็กลงหน่อย จะได้เห็นหลายรูปในจอเดียว เหมือนผนังที่แขวนรูปเต็ม
  const maxW = viewW * (narrow ? 0.62 : 0.42);
  const cols: Column[] = [];
  const rand = rng(20201201);
  // มือถือแนวตั้ง: ผนังสูงแต่จอแคบ ระยะห่างคิดจากความกว้างจอ ไม่ให้ห่างเกิน
  const between = () =>
    Math.round(narrow ? 14 + rand() * 12 : wallH * (0.06 + rand() * 0.07));

  /** ความสูงรูปสำหรับแถวเรียงเท่ากัน (รูปเมมเบอร์ / รูปคอนเสิร์ต) */
  const rowH = Math.max(
    40,
    Math.min(
      wallH * (narrow ? 0.2 : 0.24),
      160,
      wallH - chrome - nail - PLAQUE,
    ),
  );

  /** ความกว้างกรอบ จากความสูงรูปที่ต้องการ (ถ้ากว้างเกินจอ ย่อลง) */
  const frameW = (p: GalleryPhoto, imgH: number) =>
    Math.min(imgH * ratioOf(p), maxW - chrome) + chrome;

  cols.push({
    kind: "intro",
    key: "intro",
    width: Math.min(viewW * 0.78, 380),
  });

  if (hasVideo) {
    // คลิป 16:9 + กรอบ + ป้ายชื่อด้านล่าง ต้องไม่สูงเกินผนัง
    const w = Math.max(
      120,
      Math.min(((wallH - 80) * 16) / 9, viewW * 0.86, 672),
    );
    cols.push({ kind: "video", key: "video", width: w });
  }

  // รูปเมมเบอร์: แถวเดียวขนาดเท่ากัน มีป้ายชื่อ
  if (portraits.length) {
    cols.push({
      kind: "sign",
      key: "sign-members",
      title: "Members of 4EVE",
      width: 0,
    });
    const imgH = rowH;
    // แยกเป็นคนละคอลัมน์ (กดก้าวทีละคนได้) ระยะห่างเท่ากัน
    portraits.forEach((p, i) =>
      cols.push({
        kind: "members",
        key: `member-${p.id}`,
        slots: [{ photo: p, index: i, width: frameW(p, imgH) }],
        width: frameW(p, imgH),
      }),
    );
  }

  let sinceDecor = 0;
  for (const sec of sections) {
    if (!sec.photos.length) continue;
    cols.push({
      kind: "sign",
      key: `sign-${sec.key}`,
      title: sec.title,
      subtitle: sec.subtitle,
      width: 0,
    });
    const ps = sec.photos;
    if (sec.row) {
      // จัดเป็นแถวเดียวสูงเท่ากัน ระยะห่างเท่ากัน แบบเดียวกับรูปเมมเบอร์
      // ใหญ่กว่ารูปเมมเบอร์ ~35% (ไม่มีป้ายชื่อใต้รูป เลยใช้ที่ส่วนนั้นได้) แต่ไม่เกินผนัง
      const h = Math.max(40, Math.min(rowH * 1.35, 215, wallH - chrome - nail));
      ps.forEach((p, k) =>
        cols.push({
          kind: "members",
          key: `${sec.key}-${p.id}`,
          slots: [{ photo: p, index: sec.startIndex + k, width: frameW(p, h) }],
          width: frameW(p, h),
        }),
      );
      continue;
    }
    let i = 0;
    while (i < ps.length) {
      const r = ratioOf(ps[i]);
      const left = ps.length - i;
      const roll = rand();
      let n: 1 | 2 | 3;
      let scale: number;
      let align: "start" | "center" | "end" = "center";
      const gap = narrow ? 16 : Math.round(wallH * 0.05);
      const canPair = left >= 2 && room(2, gap) * 0.8 >= MIN_IMG;
      const canTrio =
        left >= 3 &&
        room(3, gap) * 0.75 >= MIN_IMG &&
        ps.slice(i, i + 3).every((p) => ratioOf(p) >= 0.9);
      // มือถือแนวตั้ง: ซ้อน 2–3 รูปให้เต็มความสูงผนัง (รูปเดี่ยวน้อยลงและใหญ่ขึ้น)
      const tallNarrow = narrow && wallH >= 380;
      if (tallNarrow) {
        const trioOk = left >= 3 && room(3, gap) * 0.9 >= MIN_IMG;
        if (trioOk && roll < 0.32) {
          n = 3;
          scale = 0.88 + rand() * 0.1;
        } else if (canPair && roll < 0.82) {
          n = 2;
          scale = 0.78 + rand() * 0.14;
        } else {
          n = 1;
          scale = 0.58 + rand() * 0.14;
        }
      } else if (canTrio && roll < 0.22) {
        n = 3;
        scale = 0.75;
      } else if (canPair && roll < (r < 0.85 ? 0.62 : 0.68)) {
        n = 2;
        scale = narrow ? 0.48 + rand() * 0.1 : 0.55 + rand() * 0.1;
      } else if (roll < 0.82) {
        // รูปเดี่ยว
        n = 1;
        scale = narrow ? 0.34 + rand() * 0.1 : 0.42 + rand() * 0.1;
      } else {
        // รูปเดี่ยวเล็ก แขวนสูงหรือต่ำ
        n = 1;
        scale = narrow ? 0.24 + rand() * 0.06 : 0.28 + rand() * 0.06;
        align = rand() < 0.5 ? "start" : "end";
      }
      // จอเตี้ย (มือถือแนวนอน) รูปเล็กเกินไปจะดูไม่รู้เรื่อง ให้ใช้พื้นที่ผนังได้มากขึ้น แต่ไม่เกินผนัง
      const imgH = Math.min(
        room(n, gap),
        Math.max(room(n, gap) * scale, MIN_IMG),
      );
      const slots = ps
        .slice(i, i + n)
        .map((p, k) => ({
          photo: p,
          index: sec.startIndex + i + k,
          width: frameW(p, imgH),
        }));
      sinceDecor++;
      const decor =
        sinceDecor >= 5 && rand() < 0.45
          ? rand() < 0.5
            ? "tree"
            : "plant"
          : undefined;
      if (decor) sinceDecor = 0;
      cols.push({
        kind: "photos",
        key: `${sec.key}-${i}`,
        slots,
        align,
        gap,
        width: Math.max(...slots.map((s) => s.width)),
        decor,
      });
      i += n;
    }
  }

  // กระดานข้อความท้ายทาง
  if (hasBoard)
    cols.push({
      kind: "board",
      key: "board",
      width: Math.round(Math.min(narrow ? viewW * 0.86 : viewW * 0.5, 560)),
    });

  // ระยะห่างระหว่างคอลัมน์ ใส่เป็น marginLeft ตอนวาด
  return cols.map((c, i) => ({
    ...c,
    gapBefore:
      c.kind === "members" && cols[i - 1]?.kind === "members"
        ? Math.round(wallH * 0.07)
        : between(),
  }));
}

export type PlacedColumn = Column & { gapBefore: number };
