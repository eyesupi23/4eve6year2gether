import { useEffect, useRef, type ReactNode } from "react";
import { PixelIcon, type IconName } from "../../components/PixelIcon";
import { PixelButton } from "../../components/PixelButton";

type Props = {
  open: boolean;
  onEnter: () => void;
  /** ข้อความบนหน้าต่าง (ไม่ใส่ = ข้อความของห้อง gallery) */
  icon?: IconName;
  title?: string;
  /** ขึ้นบรรทัดใหม่ได้ด้วย JSX เช่น subtitle={<>บรรทัดแรก<br />บรรทัดสอง</>} */
  subtitle?: ReactNode;
  button?: string;
  note?: string;
};

/**
 * หน้าต่างต้อนรับก่อนเข้าห้อง: ต้องกด "เริ่มเยี่ยมชม" ก่อน
 * (การกดปุ่มคือสิ่งที่ทำให้เบราว์เซอร์ยอมเล่นคลิปพร้อมเสียง)
 */
export function EntryGate({
  open,
  onEnter,
  icon = "camera",
  title = "Memory room",
  subtitle = ".✦ ݁˖ ทุกความทรงจำ มีรอยยิ้มเสมอ .✦ ݁˖",
  button = "เริ่มเยี่ยมชม",
  note = "ระหว่างเยี่ยมชมมีคลิปและเสียงเล่นอยู่ด้วยน้า",
}: Props) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-labelledby="entry-title"
      // กด Esc ไม่ปิด ต้องกดปุ่มเริ่มเยี่ยมชมเท่านั้น
      onCancel={(e) => e.preventDefault()}
      className="px-frame m-auto w-[calc(100%-2rem)] max-w-sm animate-zoom bg-paper p-0 text-ink backdrop:bg-sky-deep/85"
    >
      <div className="flex flex-col items-center px-6 pt-8 pb-7 text-center">
        <span className="grid size-14 place-items-center bg-blush text-ink shadow-[3px_3px_0_0_rgb(74_53_48/0.35)]">
          <PixelIcon name={icon} className="size-7" />
        </span>
        <h2
          id="entry-title"
          className="mt-5 font-pixel text-base leading-relaxed text-roof sm:text-lg"
        >
          {title}
        </h2>
        <p className="mt-2 text-sm text-ink/70">
          {subtitle}
        </p>

        <PixelButton
          onClick={onEnter}
          autoFocus
          className="mt-7 w-full max-w-60 text-lg"
        >
          {button}
        </PixelButton>
        <p className="mt-3 flex items-center gap-1.5 text-xs text-ink/60">
          <PixelIcon name="music" className="size-3 shrink-0" />
          {note}
          <PixelIcon name="music" className="size-3 shrink-0" />
        </p>
      </div>
    </dialog>
  );
}
