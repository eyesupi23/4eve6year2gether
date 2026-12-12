import { useRef, useState } from 'react'
import { RoomScene } from '../../components/RoomScene'
import { PixelIcon } from '../../components/PixelIcon'
import { Plant } from '../../components/decor/Decor'
import { ChristmasTree } from '../../components/decor/Christmas'
import { conPhotos, portraitRows, wallPhotos, type GalleryPhoto } from '../../data/debutGallery'
import { useSeason } from '../../theme/season'
import { VideoScreen, hasDebutVideo, type VideoScreenHandle } from './VideoScreen'
import { EntryGate } from './EntryGate'
import { WallFrame, ratioOf } from './WallFrame'

const portraitCount = portraitRows.flat().length

/** ขอบคั่นเล็ก ๆ ระหว่างแต่ละส่วน */
function Divider() {
  return (
    <div aria-hidden="true" className="mx-auto my-12 flex max-w-xs items-center gap-3 text-roof sm:my-14">
      <span className="h-0.5 flex-1 bg-wood/40" />
      <PixelIcon name="heart" className="size-4" />
      <span className="h-0.5 flex-1 bg-wood/40" />
    </div>
  )
}

/** รูปติดผนังจัดเป็นแถวตามสัดส่วนรูปจริง (ไม่ครอป) */
function PhotoWall({ label, photos, startIndex, className }: { label: string; photos: GalleryPhoto[]; startIndex: number; className: string }) {
  if (photos.length === 0) return null
  return (
    <section aria-label={label} className={`mx-auto flex flex-wrap items-center justify-center gap-x-4 gap-y-7 sm:gap-x-8 sm:gap-y-12 ${className}`}>
      {photos.map((p, i) => {
        const r = ratioOf(p)
        return (
          <WallFrame
            key={p.id}
            photo={p}
            index={startIndex + i}
            style={{ flex: `${r} 1 calc(var(--row) * ${r})`, maxWidth: `min(100%, calc(var(--row) * ${r} * 1.7))` }}
          />
        )
      })}
    </section>
  )
}

export default function DebutGalleryRoomVertical() {
  const { christmas } = useSeason()
  /** ยังไม่กด "เริ่มเยี่ยมชม" (เข้าห้องใหม่ทุกครั้งจะเริ่มที่หน้าต่างนี้) */
  const [entered, setEntered] = useState(!hasDebutVideo)
  const videoRef = useRef<VideoScreenHandle>(null)

  let offset = 0

  return (
    <RoomScene
      title="DAY ONE AND ONE DAY"
      emblem="camera"
      description={`จากวันแรกจนถึงวันนี้ พวกแกเก่งกันมากๆ เลยนะ :)`}
      floor={
        <div className="relative mx-auto flex max-w-3xl items-end justify-between">
          <Plant className="mb-1 origin-bottom scale-125" />
          {christmas ? <ChristmasTree className="h-24 sm:h-28" /> : <Plant className="mb-1 origin-bottom scale-125" />}
        </div>
      }
    >
      {/* 1. คลิปด้านบนสุด */}
      <EntryGate
        open={!entered}
        onEnter={() => {
          // เริ่มเล่นในจังหวะที่ผู้ใช้กดเลย เบราว์เซอร์จะยอมให้มีเสียง
          videoRef.current?.start()
          setEntered(true)
        }}
      />
      <VideoScreen ref={videoRef} />

      {/* 2. รูปเมมเบอร์ แถวละ 3 และ 4 */}
      <section aria-label="รูปเมมเบอร์" className="mx-auto mt-14 flex max-w-3xl flex-col gap-8 sm:mt-16 sm:gap-10">
        {portraitRows.map((row) => {
          const start = offset
          offset += row.length
          return (
            <div key={row[0].id} className="flex justify-center gap-3 sm:gap-8">
              {row.map((p, i) => (
                <WallFrame
                  key={p.id}
                  photo={p}
                  index={start + i}
                  plaque
                  uniform
                  className="w-[calc((100%-2.25rem)/4)] shrink-0 sm:w-36"
                />
              ))}
            </div>
          )
        })}
      </section>

      {/* 3. รูปคอนเสิร์ต (public/gallery/con) */}
      {conPhotos.length > 0 && <Divider />}
      <PhotoWall
        label="รูปคอนเสิร์ต"
        photos={conPhotos}
        startIndex={portraitCount}
        className="max-w-3xl [--row:6rem] sm:[--row:12rem]"
      />

      {/* 4. รูปอื่น ๆ (public/gallery/4eveN.webp) เรียงตามเลข */}
      <Divider />
      <PhotoWall
        label="รูปวันเดบิวต์"
        photos={wallPhotos}
        startIndex={portraitCount + conPhotos.length}
        className="max-w-4xl [--row:6.5rem] sm:[--row:15rem]"
      />
    </RoomScene>
  )
}
