import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import { Door } from "../components/Door";
import { featureLocks, isLocked } from "../config/doors";
import { PixelIcon } from "../components/PixelIcon";
import { PixelMember } from "../components/PixelMember";
import { PixelArt } from "../components/PixelArt";
import { rooms } from "../rooms/registry";
import { members } from "../data/members";
// import { site } from "../config/site"; // เปิดคู่กับชื่อวง/tagline ที่คอมเมนต์ไว้ในหัวบ้าน
import { SpeechBubble } from "../components/SpeechBubble";
import { QuoteEditor } from "../components/QuoteEditor";
import { useMemberQuotes } from "../hooks/useMemberQuotes";
import {
  Bunting,
  CozyWindow,
  FairyLights,
  Frame,
  Plant,
} from "../components/decor/Decor";
import {
  ChristmasTree,
  Garland,
  Holly,
  Stocking,
} from "../components/decor/Christmas";
import { useSeason } from "../theme/season";

const upperRooms = rooms.filter((r) => r.floor === "upper");
const groundRooms = rooms.filter((r) => r.floor !== "upper");
const groundLeft = groundRooms.slice(0, Math.ceil(groundRooms.length / 2));
const groundRight = groundRooms.slice(Math.ceil(groundRooms.length / 2));

/** โน้ตเพลงลอยขึ้นจากวงร้องเพลง */
const notes = [
  { left: "12%", delay: "0s", drift: "-10px", icon: "music" as const },
  { left: "30%", delay: "1.2s", drift: "8px", icon: "heart" as const },
  { left: "50%", delay: "0.6s", drift: "-6px", icon: "music" as const },
  { left: "68%", delay: "1.8s", drift: "10px", icon: "heart" as const },
  { left: "86%", delay: "2.6s", drift: "-8px", icon: "music" as const },
];

/** บันไดขั้น ๆ จากพื้นขึ้นชั้นลอย พร้อมพรมปูบันได */
function Stairs({ side }: { side: "left" | "right" }) {
  const steps = 8;
  const pts: string[] = side === "left" ? ["0% 100%"] : ["100% 100%"];
  for (let i = 0; i < steps; i++) {
    const x1 = (i / steps) * 100;
    const y = 100 - ((i + 1) / steps) * 100;
    const x2 = ((i + 1) / steps) * 100;
    if (side === "left") pts.push(`${x1}% ${y}%`, `${x2}% ${y}%`);
    else pts.push(`${100 - x1}% ${y}%`, `${100 - x2}% ${y}%`);
  }
  pts.push(side === "left" ? "100% 100%" : "0% 100%");
  return (
    <div
      aria-hidden="true"
      className={`absolute bottom-0 hidden h-full w-[18%] sm:block ${side === "left" ? "left-0" : "right-0"}`}
      style={{
        clipPath: `polygon(${pts.join(",")})`,
        backgroundColor: "var(--color-wood-light)",
        backgroundImage:
          "linear-gradient(var(--color-paper) 4px, var(--color-rug) 4px, var(--color-rug) 9px, transparent 9px)",
        backgroundSize: `100% ${100 / steps}%`,
      }}
    />
  );
}

function Fireplace() {
  const { christmas } = useSeason();
  return (
    <div
      className="flex w-[34%] max-w-56 min-w-24 flex-col items-center self-end"
      aria-hidden="true"
    >
      {/* หิ้ง: เทียนเล็ก 3 เล่ม ต้นไม้ */}
      <div className="flex w-[112%] items-end justify-evenly px-[6%] pb-0.5">
        <Plant small className="hidden sm:flex" />
        <span className="flex flex-col items-center">
          <span className="h-2 w-1 origin-bottom animate-flicker bg-ember" />
          <span className="h-4 w-1.5 bg-paper" />
        </span>
        <span className="flex flex-col items-center">
          <span className="h-2 w-1 origin-bottom animate-flicker bg-ember [animation-delay:0.25s]" />
          <span className="h-4 w-1.5 bg-paper" />
        </span>
        <span className="flex flex-col items-center">
          <span className="h-2 w-1 origin-bottom animate-flicker bg-ember [animation-delay:0.5s]" />
          <span className="h-4 w-1.5 bg-paper" />
        </span>
      </div>
      <div className="relative z-10 h-3 w-[118%] bg-wood-dark">
        {christmas && (
          <>
            <Garland swags={4} className="absolute inset-x-0 top-1" />
            {/* ถุงเท้าแขวนหิ้ง */}
            <div className="absolute inset-x-[12%] top-full flex justify-between">
              <Stocking className="w-3.5 sm:w-5" />
              <Stocking color="#6f8f6a" className="w-3.5 sm:w-5" />
              <Stocking className="w-3.5 sm:w-5" />
            </div>
          </>
        )}
      </div>
      {/* ตัวเตาอิฐ */}
      <div className="bricks w-full p-2 sm:p-3">
        <div className="px-arch relative aspect-[5/4] w-full overflow-hidden bg-[#5a423a]">
          <span className="absolute inset-x-0 bottom-0 h-3/4 bg-[radial-gradient(ellipse_at_50%_100%,rgb(243_207_142/0.6),transparent_70%)]" />
          <span className="absolute bottom-[14%] left-[24%] h-[34%] w-[16%] origin-bottom animate-flicker bg-ember" />
          <span className="absolute bottom-[14%] left-[41%] h-[48%] w-[18%] origin-bottom animate-flicker bg-ember [animation-delay:0.3s]" />
          <span className="absolute bottom-[14%] left-[60%] h-[30%] w-[16%] origin-bottom animate-flicker bg-ember [animation-delay:0.7s]" />
          <span className="absolute bottom-[14%] left-[45%] h-[28%] w-[10%] origin-bottom animate-flicker bg-butter [animation-delay:0.2s]" />
          <span className="absolute bottom-[14%] left-[28%] h-[16%] w-[8%] origin-bottom animate-flicker bg-butter [animation-delay:0.5s]" />
          <span className="absolute inset-x-[16%] bottom-[6%] h-[10%] bg-wood" />
        </div>
      </div>
    </div>
  );
}

/**
 * ที่นั่งล้อมวงรอบโต๊ะ (x, y เป็น % ของพื้นที่พรม, scale ให้คนด้านหลังเล็กลงนิด)
 * เรียงตามลำดับเมมเบอร์: หน้าซ้าย → ซ้าย → หลัง 3 คน → ขวา → หน้าขวา
 * เปิดด้านหน้าไว้ให้ทุกคนหันหน้าออกมาเห็นได้
 */
const seatLayout = [
  { x: 26, y: 92, scale: 1 },
  { x: 10, y: 62, scale: 0.93 },
  { x: 32, y: 37, scale: 0.86 },
  { x: 50, y: 34, scale: 0.86 },
  { x: 68, y: 37, scale: 0.86 },
  { x: 90, y: 62, scale: 0.93 },
  { x: 74, y: 92, scale: 1 },
];
const seats = members.map((member, i) => ({
  member,
  ...seatLayout[i % seatLayout.length],
}));

/** เวลาที่ bubble แต่ละอันค้างก่อนสลับไปคนถัดไป */
const BUBBLE_MS = 4500;

/** ตัวริมซ้าย/ขวา ยึดกล่องคำพูดไว้ด้านใน จะได้ไม่ล้นฉาก */
const bubbleAlign = (x: number) =>
  x <= 15 ? "left" : x >= 85 ? "right" : "center";

/**
 * เมมเบอร์ทีละคนพูด bubble สั้น ๆ วนไปเรื่อย ๆ (เฉพาะคนที่มีข้อความ)
 * แตะตัวละคร = เปิดหน้าเขียน / แก้คำพูดของคนนั้น (ใครก็แก้ได้ เจ้าของเว็บคอยดูเอง)
 */
function useSpeaker(quotes: Record<string, string>) {
  const speakerIds = useMemo(
    () => seats.map((s) => s.member.id).filter((id) => quotes[id]),
    [quotes],
  );
  const [activeId, setActiveId] = useState<string | null>(null);
  const current =
    activeId && quotes[activeId] ? activeId : (speakerIds[0] ?? null);

  useEffect(() => {
    if (speakerIds.length === 0) return;
    const t = setTimeout(() => {
      const i = current ? speakerIds.indexOf(current) : -1;
      setActiveId(speakerIds[(i + 1) % speakerIds.length]);
    }, BUBBLE_MS);
    return () => clearTimeout(t);
  }, [current, speakerIds]);

  return { speakingId: current, speak: setActiveId };
}

/**
 * เสียงของเมมเบอร์ เล่นทีละคน: กดคนใหม่ = หยุดคนเดิมแล้วเล่นคนใหม่, กดคนเดิมซ้ำ = หยุด
 */
function useVoicePlayer() {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [playingId, setPlayingId] = useState<string | null>(null);

  const stop = () => {
    const a = audioRef.current;
    if (a) {
      a.onended = null;
      a.pause();
      a.removeAttribute("src");
      a.load();
    }
    audioRef.current = null;
    setPlayingId(null);
  };

  useEffect(() => stop, []);

  // โหลดไฟล์เสียงล่วงหน้าเงียบ ๆ หลังเปิดหน้า (ไฟล์ละไม่กี่สิบ KB) กดครั้งแรกจะได้ดังทันที
  useEffect(() => {
    const t = setTimeout(() => {
      for (const m of members) if (m.voice) fetch(m.voice).catch(() => {});
    }, 1500);
    return () => clearTimeout(t);
  }, []);

  const toggle = (id: string, src: string) => {
    const wasPlaying = playingId === id;
    stop();
    if (wasPlaying) return;
    const a = new Audio(src);
    audioRef.current = a;
    a.onended = () => {
      if (audioRef.current === a) stop();
    };
    setPlayingId(id);
    a.play().catch(() => {
      if (audioRef.current === a) stop();
    });
  };

  return { playingId, toggle };
}

/**
 * เค้กวันครบรอบ 2 ชั้น เทียน 6 เล่ม (ตามจำนวนปี) เปลวไฟกระพริบ
 * F/f เปลวไฟ  A/B เทียน  K/k ครีมชมพู  S/s เนื้อเค้ก  C ครีมคั่น  R สตรอว์เบอร์รี  P/p จาน
 */
const cakeRows = [
  ".....F.F.F.F.F.F......",
  ".....f.f.f.f.f.f......",
  ".....A.B.A.B.A.B......",
  ".....A.B.A.B.A.B......",
  "....KKKKKKKKKKKKKK....",
  "....KKRKKKKKKKKRKK....",
  "....SKSSSKSSSSKSSK....",
  "....CCCCCCCCCCCCCC....",
  "....SSSSSSSSSSSSSS....",
  ".KKKKKKKKKKKKKKKKKKKK.",
  ".KRKKKKRKKKKKRKKKKRKK.",
  ".SKSSSKSSSSKSSSKSSKSS.",
  ".CCCCCCCCCCCCCCCCCCCC.",
  ".SSSSSSSSSSSSSSSSSSSS.",
  ".ssssssssssssssssssss.",
  "PPPPPPPPPPPPPPPPPPPPPP",
  ".pppppppppppppppppppp.",
];
const cakeColors = {
  F: "#f3cf8e",
  f: "#e39a63",
  A: "#a9bccd",
  B: "#a8bf9c",
  K: "#e9b8b3",
  k: "#d39a95",
  S: "#f0da9e",
  s: "#dcc086",
  C: "#fbf3e4",
  R: "#c0605e",
  P: "#fbf3e4",
  p: "#cbbba3",
};

/** โต๊ะเตี้ยกลางวง พร้อมเค้กวันครบรอบ */
function TeaTable() {
  return (
    <div
      aria-hidden="true"
      className="absolute top-[64%] left-1/2 flex w-[30%] -translate-x-1/2 -translate-y-1/2 flex-col items-center"
      style={{ zIndex: 64 }}
    >
      <div className="relative z-10 flex w-[86%] items-end justify-center gap-1.5 sm:gap-2.5">
        {/* จานเล็ก + ส้อม */}
        <span className="mb-1 flex flex-col items-center">
          <span className="h-1.5 w-px bg-wood-dark sm:h-2" />
          <span className="h-1 w-3 bg-paper sm:w-4" />
        </span>
        <PixelArt
          rows={cakeRows}
          colors={cakeColors}
          blink="F"
          className="block w-[58%] -mb-1"
        />
        <span className="mb-1 flex flex-col items-center">
          <span className="h-1.5 w-px bg-wood-dark sm:h-2" />
          <span className="h-1 w-3 bg-paper sm:w-4" />
        </span>
      </div>
      {/* ท็อปโต๊ะวงรี */}
      <span className="-mt-2 h-5 w-full rounded-[50%] border-b-4 border-wood-dark bg-wood sm:h-7" />
      <span className="flex w-[70%] justify-between">
        <span className="h-2 w-1.5 bg-wood-dark sm:h-3 sm:w-2" />
        <span className="h-2 w-1.5 bg-wood-dark sm:h-3 sm:w-2" />
      </span>
    </div>
  );
}

export default function HouseLobby() {
  const { christmas } = useSeason();
  const { quotes, save, verifyCode } = useMemberQuotes();
  const { speakingId, speak } = useSpeaker(quotes);
  const { playingId, toggle: toggleVoice } = useVoicePlayer();
  const [editingId, setEditingId] = useState<string | null>(null);
  const editing = members.find((m) => m.id === editingId) ?? null;
  return (
    <div className="flex min-h-dvh flex-col bg-[#d9c7ac]">
      <main className="wallpaper relative mx-auto flex w-full max-w-5xl flex-1 flex-col overflow-hidden border-wood-dark text-ink sm:border-x-4">
        {/* ขอบเพดาน */}
        <div aria-hidden="true" className="h-3 bg-wood-dark" />
        <Bunting />

        {/* หน้าต่าง + กรอบรูป (ฉากหลัง) */}
        <CozyWindow className="absolute top-28 left-[7%] hidden h-48 w-20 sm:block" />
        <CozyWindow className="absolute top-28 right-[7%] hidden h-48 w-20 sm:block" />
        <Frame
          icon="heart"
          className="absolute top-[13.5rem] left-[24%] hidden -rotate-3 sm:grid"
        />
        <Frame
          icon="music"
          className="absolute top-[12rem] right-[24%] hidden rotate-2 sm:grid"
        />

        <header className="relative z-10 px-4 pt-12 text-center sm:pt-16">
          {christmas && (
            <p className="mb-2 flex items-center justify-center gap-2 font-pixel text-[28px] text-[#EE018F] sm:text-3xl">
              <Holly className="w-4" /> 4EVE
              <Holly className="w-4" />
            </p>
          )}
          {/* <p className="text-base font-semibold tracking-wide text-roof">{site.groupName}</p> */}
          <h1 className="mt-1 text-xl leading-tight font-bold text-ink sm:text-2xl">
            อยู่ด้วยกันมา<span className="text-[#EE018F]"> 6 </span>ปีแล้ว
          </h1>
          <h1 className="mt-3 text-xl leading-tight font-bold text-ink sm:text-2xl">
            อยู่ด้วยกันไปอีก 10 ปี 20 ปีเลยนะ
          </h1>

          {/* <p className="mx-auto mt-3 max-w-sm text-sm text-ink/70 sm:text-base">
            {site.tagline}
          </p> */}
        </header>

        {/* โถง: ชั้นลอย + ชั้นล่าง */}
        <section
          aria-label="ประตูห้องต่าง ๆ"
          className="relative z-10 mt-8 flex flex-1 flex-col justify-end"
        >
          {upperRooms.length > 0 && (
            <div className="relative mx-auto w-full sm:w-[64%]">
              <FairyLights className="absolute inset-x-6 -top-2" />
              <div className="flex flex-nowrap items-end justify-center gap-x-2 px-1 pt-4 sm:gap-x-8 sm:px-4">
                {upperRooms.map((room) => (
                  <Door
                    key={room.slug}
                    room={room}
                    locked={isLocked(room.slug)}
                  />
                ))}
              </div>
              {/* ราวระเบียงสีครีม (อยู่หน้าประตู) + พื้นชั้นลอย */}
              <div
                aria-hidden="true"
                className="pointer-events-none relative -mt-12 sm:-mt-14"
              >
                {/* ต้นไม้หัวท้ายชั้นลอย (ยืนบนพื้นชั้นลอย หลังราว) */}
                {christmas ? (
                  <>
                    <ChristmasTree
                      gifts={false}
                      className="absolute bottom-[calc(100%-3.6rem)] left-[4%] h-24 sm:bottom-[calc(100%-4.1rem)] sm:h-28"
                    />
                    <ChristmasTree
                      gifts={false}
                      className="absolute right-[4%] bottom-[calc(100%-3.6rem)] h-24 sm:bottom-[calc(100%-4.1rem)] sm:h-28"
                    />
                  </>
                ) : (
                  <>
                    <Plant className="absolute bottom-[calc(100%-3.6rem)] left-[6%] sm:bottom-[calc(100%-4.1rem)]" />
                    <Plant className="absolute right-[6%] bottom-[calc(100%-3.6rem)] sm:bottom-[calc(100%-4.1rem)]" />
                  </>
                )}
                <div className="relative h-2.5 bg-wood-dark">
                  {christmas && (
                    <Garland
                      swags={7}
                      className="absolute inset-x-0 top-1.5 z-10"
                    />
                  )}
                </div>
                <div className="relative h-9 bg-[repeating-linear-gradient(90deg,var(--color-paper)_0_6px,transparent_6px_20px)] sm:h-11" />
                <div className="relative h-4 border-b-4 border-wood-dark bg-wood" />
                <div className="h-4 bg-[linear-gradient(180deg,rgb(74_53_48/0.18),transparent)]" />
              </div>
            </div>
          )}

          {/* ชั้นล่าง */}
          <div className="relative mt-6 sm:mt-2">
            {/* ผนังไม้ครึ่งล่าง */}
            <div
              aria-hidden="true"
              className="absolute inset-x-0 bottom-0 h-[38%] border-t-4 border-wood bg-wood-light/60 bg-[repeating-linear-gradient(90deg,transparent_0_46px,rgb(116_80_56/0.25)_46px_49px)]"
            />
            <Stairs side="left" />
            <Stairs side="right" />
            <div className="relative flex items-end justify-center gap-3 px-3 sm:gap-10">
              <div className="flex flex-col items-center gap-6">
                {groundLeft.map((room) => (
                  <Door
                    key={room.slug}
                    room={room}
                    locked={isLocked(room.slug)}
                  />
                ))}
              </div>
              <Fireplace />
              <div className="flex flex-col items-center gap-6">
                {groundRight.map((room) => (
                  <Door
                    key={room.slug}
                    room={room}
                    locked={isLocked(room.slug)}
                  />
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* พื้นไม้ + พรม + เมมเบอร์นั่งล้อมวงร้องเพลง */}
        <div className="wood-floor relative z-10 border-t-4 border-wood-dark px-2 pt-10 pb-12 sm:pt-12 sm:pb-16">
          <div className="relative mx-auto aspect-[2/1] w-full max-w-2xl">
            {/* พรมวงรี ขอบเย็บประ */}
            <div
              aria-hidden="true"
              className="absolute -inset-x-[2%] top-[16%] -bottom-[12%] rounded-[50%] border-4 border-rug-dark bg-rug outline-4 outline-offset-[-14px] outline-paper/60 outline-dashed"
            />
            {notes.map((n) => (
              <span
                key={n.left}
                aria-hidden="true"
                className="absolute -top-4 animate-note text-roof"
                style={
                  {
                    left: n.left,
                    animationDelay: n.delay,
                    "--drift": n.drift,
                  } as CSSProperties
                }
              >
                <PixelIcon name={n.icon} className="size-3.5 sm:size-4" />
              </span>
            ))}
            {christmas && (
              <ChristmasTree className="absolute -top-[10%] left-0 h-[38%] sm:top-[2%] sm:-left-[12%] sm:h-[58%]" />
            )}
            <TeaTable />
            <ul aria-label="เมมเบอร์นั่งล้อมวงร้องเพลงด้วยกัน">
              {seats.map(({ member: m, x, y, scale }, i) => (
                <li
                  key={m.id}
                  className="absolute flex flex-col items-center"
                  title={`${m.name} · ${m.itemLabel}`}
                  style={{
                    left: `${x}%`,
                    top: `${y}%`,
                    zIndex: m.id === speakingId ? 100 : Math.round(y),
                    transform: `translate(-50%, -100%) scale(${scale})`,
                    transformOrigin: "50% 100%",
                  }}
                >
                  {m.id === speakingId && quotes[m.id] && (
                    <SpeechBubble
                      key={quotes[m.id]}
                      text={quotes[m.id]}
                      align={bubbleAlign(x)}
                    />
                  )}
                  {featureLocks.memberQuotes ? (
                    /* ล็อกการเขียนคำพูด (src/config/doors.ts) กดตัวศิลปินไม่ได้ */
                    <div className="block">
                      <PixelMember
                        member={m}
                        hat={christmas}
                        delay={`${(i % 3) * 0.18}s`}
                        className="h-[4.5rem] w-[3.15rem] sm:h-[6.5rem] sm:w-[4.5rem]"
                      />
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setEditingId(m.id)}
                      aria-label={`เขียนคำพูดของ ${m.name}`}
                      className="block cursor-pointer"
                    >
                      <PixelMember
                        member={m}
                        hat={christmas}
                        delay={`${(i % 3) * 0.18}s`}
                        className="h-[4.5rem] w-[3.15rem] sm:h-[6.5rem] sm:w-[4.5rem]"
                      />
                    </button>
                  )}
                  {m.voice && (
                    <button
                      type="button"
                      onClick={() => toggleVoice(m.id, m.voice!)}
                      aria-label={
                        playingId === m.id
                          ? `หยุดเสียงของ ${m.name}`
                          : `ฟังเสียงของ ${m.name}`
                      }
                      aria-pressed={playingId === m.id}
                      className={`mt-0.5 grid size-5 cursor-pointer place-items-center rounded-sm border border-wood-dark/40 sm:size-6 ${
                        playingId === m.id
                          ? "bg-roof text-paper"
                          : "bg-white text-ink hover:bg-white/80"
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className={`block size-3.5 bg-current sm:size-4 ${playingId === m.id ? "animate-pulse" : ""}`}
                        style={{
                          maskImage: "url(/icon/sound.svg)",
                          WebkitMaskImage: "url(/icon/sound.svg)",
                          maskSize: "contain",
                          WebkitMaskSize: "contain",
                          maskRepeat: "no-repeat",
                          WebkitMaskRepeat: "no-repeat",
                          maskPosition: "center",
                          WebkitMaskPosition: "center",
                        }}
                      />
                    </button>
                  )}
                </li>
              ))}
            </ul>
          </div>
        </div>
        <QuoteEditor
          member={editing}
          current={editing ? (quotes[editing.id] ?? "") : ""}
          onClose={() => setEditingId(null)}
          onVerify={verifyCode}
          onSave={async (id, message, code) => {
            await save(id, message, code);
            speak(id); // บันทึกแล้วให้คนนั้นพูดทันที
          }}
        />
      </main>
    </div>
  );
}
