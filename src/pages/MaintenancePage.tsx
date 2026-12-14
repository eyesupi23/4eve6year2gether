import { useEffect, useState } from "react";
import { PixelMember } from "../components/PixelMember";
import { SpeechBubble } from "../components/SpeechBubble";
import { Bunting, CozyWindow, FairyLights, Plant } from "../components/decor/Decor";
import { Garland, Holly } from "../components/decor/Christmas";
import { members } from "../data/members";
import { maintenance } from "../config/maintenance";
import { useSeason } from "../theme/season";

const wainscot =
  "border-t-4 border-wood bg-wood-light/60 bg-[repeating-linear-gradient(90deg,transparent_0_46px,rgb(116_80_56/0.25)_46px_49px)]";

/** คนที่มีคำพูด (ตามลำดับเมมเบอร์) */
const speakers = members
  .map((m, i) => ({ id: m.id, line: maintenance.lines[i]?.trim() }))
  .filter((s): s is { id: string; line: string } => Boolean(s.line));

/** ให้เมมเบอร์พูดทีละคนวนไปเรื่อย ๆ */
function useRotatingSpeaker() {
  const [index, setIndex] = useState(0);
  useEffect(() => {
    if (speakers.length < 2) return;
    const t = setInterval(() => setIndex((i) => (i + 1) % speakers.length), maintenance.lineIntervalMs);
    return () => clearInterval(t);
  }, []);
  return speakers[index];
}

/**
 * หน้าปิดปรับปรุง: ห้องว่าง ๆ มีเมมเบอร์ 7 คนยืนเรียงกันบนพื้นไม้ ผลัดกันพูด
 * เปิด/ปิดที่ src/config/maintenance.ts (หิมะตกมาจาก Snowfall ใน App ตามธีมคริสต์มาส)
 */
export default function MaintenancePage() {
  const { christmas } = useSeason();
  const speaking = useRotatingSpeaker();

  return (
    <div className="flex min-h-dvh flex-col bg-[#d9c7ac]">
      <main className="wallpaper relative mx-auto flex w-full max-w-5xl flex-1 flex-col overflow-hidden border-wood-dark text-ink sm:border-x-4">
        <div aria-hidden="true" className="h-3 bg-wood-dark" />
        <Bunting />
        {christmas && <Garland swags={8} className="absolute inset-x-0 top-3" />}

        <CozyWindow className="absolute top-28 left-[5%] hidden h-48 w-20 lg:block" />
        <CozyWindow className="absolute top-28 right-[5%] hidden h-48 w-20 lg:block" />

        {/* ป้ายแขวนผนัง */}
        <div className="relative z-10 flex flex-col items-center px-4 pt-12 sm:pt-14">
          <span aria-hidden="true" className="flex w-28 justify-between">
            <span className="h-4 w-0.5 bg-wood-dark" />
            <span className="h-4 w-0.5 bg-wood-dark" />
          </span>
          <div className="px-frame relative bg-paper px-5 py-2 text-center">
            {christmas && <Holly className="absolute -top-2 -left-3 w-6" />}
            <h1 className="text-2xl leading-tight font-bold sm:text-3xl">{maintenance.title}</h1>
          </div>
          <p className="mt-4 max-w-md text-center text-sm whitespace-pre-line text-ink/70 sm:text-base">
            {maintenance.message}
          </p>
        </div>

        <FairyLights className="relative mx-auto mt-5 w-full max-w-md px-6" />

        {/* ผนังว่าง ๆ + ผนังไม้ครึ่งล่าง เมมเบอร์ยืนเรียงบนขอบพื้น */}
        <div className="relative z-10 flex flex-1 flex-col justify-end px-2 pt-24 sm:pt-28">
          <div aria-hidden="true" className={`absolute inset-x-0 bottom-0 h-[45%] ${wainscot}`} />
          <ul
            aria-label="เมมเบอร์ยืนรออยู่ในบ้าน"
            className="relative mx-auto flex max-w-full items-end justify-center gap-1 sm:gap-4"
          >
            {members.map((m, i) => (
              <li key={m.id} title={m.name} className="relative flex flex-col items-center">
                {speaking?.id === m.id && (
                  <span aria-hidden="true">
                    <SpeechBubble
                      key={speaking.line}
                      text={speaking.line}
                      align={i === 0 ? "left" : i === members.length - 1 ? "right" : "center"}
                    />
                  </span>
                )}
                <PixelMember
                  member={m}
                  hat={christmas}
                  walker
                  delay={`${(i % 3) * 0.18}s`}
                  className="block h-[4rem] w-[2.8rem] sm:h-[7rem] sm:w-[4.9rem]"
                />
              </li>
            ))}
          </ul>
        </div>

        {/* พื้นไม้ */}
        <div className="wood-floor relative flex items-start justify-between border-t-4 border-wood-dark px-4 pt-4 pb-16 sm:pb-12">
          <Plant small className="hidden sm:flex" />
          <Plant small className="hidden sm:flex" />
        </div>
      </main>
    </div>
  );
}
