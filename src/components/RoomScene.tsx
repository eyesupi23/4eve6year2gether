import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { PixelIcon, type IconName } from "./PixelIcon";
import { Bunting, CozyWindow, FairyLights, Frame } from "./decor/Decor";
import { Holly } from "./decor/Christmas";
import { useSeason } from "../theme/season";

type Props = {
  title: string;
  description?: string;
  /** ไอคอนบนป้ายชื่อห้อง */
  emblem?: IconName;
  /** ของบนผนัง (เนื้อหาหลักของห้อง) */
  children: ReactNode;
  /** ของบนพื้นไม้ด้านล่าง เช่น โต๊ะ ต้นไม้ */
  floor?: ReactNode;
  /** ปุ่มกลับไปที่ไหน (ค่าเริ่มต้น = โถงบ้าน) */
  backTo?: string;
  /** ของบนผนังตั้งอยู่บนพื้นพอดี (เช่น ประตู) ผนังไม้ครึ่งล่างอยู่ด้านหลัง */
  grounded?: boolean;
  /** ซ่อนป้ายชื่อห้อง + คำบรรยาย (เช่น ตอนกำลังเล่นเกม) ชื่อห้องยังอยู่สำหรับ screen reader */
  hideHeader?: boolean;
};

/**
 * ภายในห้องแบบเดียวกับโถงบ้าน: วอลเปเปอร์ ธงราว หน้าต่าง ป้ายชื่อห้องแขวน ผนังไม้ และพื้นไม้
 * ใช้กับห้องที่อยากให้ "เห็นเป็นห้อง" ก่อน (ห้องอื่นที่ยังเป็นหน้ากิจกรรมใช้ RoomShell)
 */
const wainscot =
  "border-t-4 border-wood bg-wood-light/60 bg-[repeating-linear-gradient(90deg,transparent_0_46px,rgb(116_80_56/0.25)_46px_49px)]";

export function RoomScene({
  title,
  description,
  emblem = "heart",
  children,
  floor,
  backTo = "/",
  grounded = false,
  hideHeader = false,
}: Props) {
  const { christmas } = useSeason();
  return (
    <div className="flex min-h-dvh flex-col bg-[#d9c7ac]">
      <header className="sticky top-[env(safe-area-inset-top,0px)] z-20 border-b-4 border-wood-dark bg-wood text-paper">
        <div className="mx-auto flex max-w-5xl items-center gap-3 px-4 py-2.5">
          <Link
            to={backTo}
            className="inline-flex min-h-11 items-center gap-2 px-2 font-semibold hover:bg-white/10"
          >
            <PixelIcon name="back" className="size-4" />
            <span>กลับ</span>
          </Link>
        </div>
      </header>

      <main className="wallpaper relative mx-auto flex w-full max-w-5xl flex-1 flex-col overflow-hidden border-wood-dark text-ink sm:border-x-4">
        <div aria-hidden="true" className="h-3 bg-wood-dark" />
        <Bunting />

        <CozyWindow className="absolute top-28 left-[5%] hidden h-48 w-20 lg:block" />
        <CozyWindow className="absolute top-28 right-[5%] hidden h-48 w-20 lg:block" />
        <Frame
          icon="heart"
          className="absolute top-[22rem] left-[7%] hidden -rotate-3 lg:grid"
        />
        <Frame
          icon="star"
          className="absolute top-[22rem] right-[7%] hidden rotate-2 lg:grid"
        />

        {/* ป้ายชื่อห้องแขวนผนัง */}
        {hideHeader ? (
          <h1 className="sr-only">{title}</h1>
        ) : (
          <div className="relative z-10 flex flex-col items-center px-4 pt-12 sm:pt-14">
            <span aria-hidden="true" className="flex w-28 justify-between">
              <span className="h-4 w-0.5 bg-wood-dark" />
              <span className="h-4 w-0.5 bg-wood-dark" />
            </span>
            <div className="px-frame relative bg-paper px-5 py-2 text-center">
              {christmas && <Holly className="absolute -top-2 -left-3 w-6" />}
              <h1 className="flex items-center justify-center gap-2 text-2xl leading-tight font-bold sm:text-3xl">
                <PixelIcon name={emblem} className="size-5 text-roof" />
                {title}
              </h1>
            </div>
            {description && (
              <p className="mt-4 max-w-md text-center text-sm whitespace-pre-line text-ink/70 sm:text-base">
                {/* ขึ้นบรรทัดใหม่ด้วย <br/> หรือ \n */}
                {description.replace(/\s*<br\s*\/?>\s*/gi, "\n")}
              </p>
            )}
          </div>
        )}

        <FairyLights
          className={`relative mx-auto w-full max-w-md px-6 ${hideHeader ? "mt-8" : "mt-5"}`}
        />

        {grounded ? (
          /* ผนัง: ของตั้งบนพื้น ผนังไม้ครึ่งล่างอยู่ด้านหลัง */
          <div className="relative z-10 flex flex-1 flex-col justify-end px-4 pt-6">
            <div
              aria-hidden="true"
              className={`absolute inset-x-0 bottom-0 h-[38%] ${wainscot}`}
            />
            <div className="relative">{children}</div>
          </div>
        ) : (
          <>
            {/* ผนัง */}
            <div className="relative z-10 flex-1 px-4 pt-6 pb-10">
              {children}
            </div>
            {/* ผนังไม้ครึ่งล่าง */}
            <div aria-hidden="true" className={`h-10 sm:h-14 ${wainscot}`} />
          </>
        )}
        {/* พื้นไม้ */}
        <div className="wood-floor relative border-t-4 border-wood-dark px-4 pt-6 pb-20 sm:pb-14">
          {floor}
        </div>
      </main>
    </div>
  );
}
