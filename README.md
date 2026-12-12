# บ้านครบรอบ 6 ปี

React + TypeScript + Tailwind CSS v4 + Vite

## เริ่มใช้งาน

```bash
npm install
npm run dev      # เปิด http://localhost:5173
npm run build    # build สำหรับ deploy
```

Deploy บน Vercel: import repo จาก GitHub ได้เลย (Framework = Vite) มี `vercel.json` สำหรับ SPA rewrite ให้แล้ว

## โครงสร้าง

```
src/
  config/site.ts          ชื่อวง วันเดบิวต์ ลิมิตโน้ต 50 ตัวอักษร / จำนวนโน้ตที่โหลดต่อหน้า
  data/
    debutGallery.ts       คลิป + รูปห้องเดบิวต์ (ไฟล์รูปอยู่ที่ public/gallery)
    songs.ts              รายชื่อเพลงทั้งหมด (id ใช้เป็น key ใน DB ห้ามเปลี่ยนภายหลัง)
    members.ts            ตัวละคร 8-bit 7 คนกลางโถง (ชื่อ ทรงผม สีผม สีชุด ของประจำตัว)
  rooms/
    registry.ts           รายการห้องทั้งหมด → ประตูหน้าแรก + route สร้างอัตโนมัติ
    debut-gallery/        ห้อง 1: ทางเดินแกลเลอรี เดินซ้าย→ขวา (คลิป → รูปเมมเบอร์ → คอนเสิร์ต → รูปอื่น ๆ) เมมเบอร์เดินตาม
                          จัดผนังที่ corridorLayout.ts / แบบเลื่อนลงเดิมเก็บไว้ที่ DebutGalleryRoom.vertical.tsx
    message-board/        ห้อง 2: กระดานโพสต์อิท
    song-ranking/         ห้อง 3: เพลง + หัวใจ + อันดับ
  services/
    types.ts              interface ของ NotesService / LikesService
    local/                ตัวจำลองข้อมูลด้วย localStorage (ใช้ตอนทำ UI)
    index.ts              จุดสลับไปใช้ Supabase
  hooks/                  useNotes, useSongLikes
  components/             PixelButton, PixelIcon, Modal, RoomShell, Door
  pages/                  HouseLobby (หน้าบ้าน), RoomPage, NotFound
```

## งานที่ต้องทำต่อ

- **รูปห้องเดบิวต์**: วางไฟล์ใน `public/gallery` แล้วเพิ่มใน `wallPhotos` ของ `src/data/debutGallery.ts` (ใส่ w / h ด้วย)
- **คลิปห้องเดบิวต์**: แนะนำอัปเป็น Unlisted บน YouTube แล้วใส่ `youtubeId` ใน `debutVideo` (หรือใส่ไฟล์ mp4 ที่ `src`)
- **ใส่เพลงจริง**: แก้ `src/data/songs.ts`
- **ชื่อวง / วันเดบิวต์**: แก้ `src/config/site.ts`
- **ตัวละครเมมเบอร์**: แก้ชื่อ ทรงผม สี และของประจำตัวใน `src/data/members.ts`
- **ตำแหน่งประตู**: ตั้ง `floor: 'upper'` (ชั้นลอย) หรือ `'ground'` (ข้างเตาผิง) ใน `src/rooms/registry.ts`
- **โน้ต**: ความยาวข้อความ / ชื่อ / จำนวนสติกเกอร์ ตั้งใน `src/config/site.ts` สติกเกอร์ที่ให้เลือกมาจากกิมมิกใน `members.ts`
  (ถ้าต่อ Supabase ให้ตาราง notes มีคอลัมน์ `stickers text[] null` และ `author text null` เพิ่ม)
- **ธีมคริสต์มาส**: ตั้งค่าเริ่มต้นที่ `defaultSeason` ใน `src/config/site.ts` (`'christmas'` / `'none'`)
  ปุ่มเกล็ดหิมะให้ผู้เข้าชมเปิด/ปิดเองตอนนี้ซ่อนอยู่ (เปิดได้ที่ `showSeasonToggle`) ของตกแต่งอยู่ใน `src/components/decor/Christmas.tsx`

### เพิ่มห้องใหม่
1. สร้างโฟลเดอร์ `src/rooms/<ชื่อห้อง>/` พร้อม component ที่ `export default`
   (ห่อด้วย `<RoomScene>` ให้ข้างในเป็นห้องตกแต่งแบบโถง หรือ `<RoomShell>` สำหรับหน้าแบบเรียบ)
2. เพิ่ม object 1 ชิ้นใน `src/rooms/registry.ts` → ได้ประตูและ URL `/room/<slug>` ทันที

### ต่อ Supabase
โค้ดฝั่งเว็บเตรียมไว้แล้ว (`src/services/supabase/`) เหลือแค่ตั้งค่า:

1. สร้างโปรเจกต์ที่ supabase.com
2. SQL Editor → วางไฟล์ `supabase/schema.sql` ทั้งไฟล์ → Run
   (สร้างตาราง โน้ต / หัวใจเพลง / คำพูดศิลปิน / อันดับเกม FEVE RUN พร้อม RLS)
3. คัดลอก `.env.example` เป็น `.env` แล้วใส่ Project URL + anon key (Project Settings → API)
4. บน Vercel: Settings → Environment Variables ใส่ 2 ค่าเดียวกัน แล้ว deploy ใหม่

ไม่มีค่า `.env` = เว็บใช้ตัวจำลองใน localStorage ของเครื่องตัวเอง (ไว้พัฒนา UI)
ล้างข้อมูลจำลอง: DevTools → Application → Local Storage → ลบ key ที่ขึ้นต้นด้วย `mock:`

ข้อควรรู้
- ลบโน้ต/อันดับที่ไม่เหมาะสม: Supabase → Table Editor → เลือกแถว → Delete
- หัวใจเพลงนับ 1 ครั้งต่อเครื่อง (ไอดีสุ่มเก็บในเบราว์เซอร์) ล้างข้อมูลเบราว์เซอร์แล้วกดใหม่ได้
- เกมรันบนเครื่องผู้เล่น จึงกันคะแนนปลอมได้ไม่ 100% (`submit_run_score` ช่วยกันได้ระดับหนึ่ง)
