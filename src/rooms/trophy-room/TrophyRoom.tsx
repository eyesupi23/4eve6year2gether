import { PixelIcon } from "../../components/PixelIcon";
import { Plant } from "../../components/decor/Decor";
import { ChristmasTree, Holly } from "../../components/decor/Christmas";
import {
  WalkCorridor,
  type CorridorDims,
} from "../../components/corridor/WalkCorridor";
import { useLayoutEffect, useState } from "react";
import { trophies, trophyMusic, type Trophy } from "../../data/trophies";
import { parseYoutube, toSeconds } from "../../lib/youtube";
import { EntryGate } from "../debut-gallery/EntryGate";
import { useMusicPlayer, type Playable } from "../song-ranking/useMusicPlayer";
import { useSeason } from "../../theme/season";
import { PixelTrophy, metalCycle, shapeCycle } from "./PixelTrophy";

/**
 * ห้องถ้วยรางวัล: ทางเดินยาวแบบห้อง gallery แต่บนผนังเป็นชั้นวางถ้วยรางวัลพิกเซล
 * ข้อมูลรางวัลแก้ที่ src/data/trophies.ts
 */

/** เพลงประจำห้อง: คิวมีเพลงเดียว เล่นจบ → เพลงถัดไปในคิว = เพลงเดิม (วนไปเรื่อย ๆ) */
const bgm = parseYoutube(trophyMusic.youtube);
const queue: Playable[] = bgm.id
  ? [
      {
        id: "trophy-bgm",
        title: trophyMusic.title ?? "",
        videoId: bgm.id,
        start: toSeconds(trophyMusic.start) ?? bgm.t ?? 0,
      },
    ]
  : [];

/** ไอคอนหยุดชั่วคราว */
function PauseIcon() {
  return (
    <span
      aria-hidden="true"
      className="flex size-4 items-center justify-center gap-[18%]"
    >
      <span className="h-[80%] w-[26%] bg-current" />
      <span className="h-[80%] w-[26%] bg-current" />
    </span>
  );
}

/**
 * ทีวีตู้ไม้บนผนังต้นทางเดิน = ตัวเล่น YouTube
 * (YouTube กำหนดให้ตัวเล่นต้องมองเห็นได้ และกว้าง-สูงอย่างน้อย 200px)
 */
function TrophyTV({ player }: { player: ReturnType<typeof useMusicPlayer> }) {
  return (
    <div className="flex flex-col items-center">
      <div className="border-4 border-wood-dark bg-wood p-2 shadow-[5px_8px_0_0_rgb(74_53_48/0.28)]">
        <div className="bg-ink p-1.5">
          <div className="relative size-[200px] overflow-hidden bg-[#3d3132]">
            {/* คลิปเป็น 16:9 แต่จอทีวีเป็นสี่เหลี่ยมจัตุรัส: ขยายตัวเล่นให้กว้าง 16:9 (356×200) แล้วจัดกึ่งกลาง
                ครอปซ้าย-ขวาออก ภาพจะเต็มจอ ไม่มีแถบดำบน-ล่าง */}
            <div
              ref={player.hostRef}
              className="absolute inset-y-0 left-1/2 w-[356px] -translate-x-1/2 [&_iframe]:block [&_iframe]:size-full"
            />
            <div aria-hidden="true" className="absolute inset-0" />
          </div>
        </div>
        {/* แผงลำโพง + ไฟ + ปุ่มเล่น/หยุด */}
        <div className="mt-2 flex items-center gap-2 px-1">
          <span
            aria-hidden="true"
            className="h-3 flex-1 bg-[repeating-linear-gradient(90deg,var(--color-wood-dark)_0_2px,transparent_2px_5px)]"
          />
          <span
            aria-hidden="true"
            className={`size-2 ${player.playing ? "animate-twinkle bg-ember" : "bg-wood-dark"}`}
          />
          <button
            type="button"
            onClick={player.toggle}
            aria-label={player.playing ? "หยุดเพลง" : "เล่นเพลง"}
            className="grid size-7 place-items-center bg-butter text-ink shadow-[inset_-2px_-2px_0_0_rgb(74_53_48/0.3)] active:translate-y-px"
          >
            {player.playing ? (
              <PauseIcon />
            ) : (
              <PixelIcon name="next" className="size-4" />
            )}
          </button>
        </div>
      </div>
      <p className="mt-3 inline-flex max-w-[232px] items-center gap-2 rounded-[2px] bg-paper/90 px-3 py-0.5 text-sm font-semibold text-ink">
        <PixelIcon
          name="music"
          className={`size-3.5 shrink-0 text-roof ${player.playing ? "animate-bob" : ""}`}
        />
        <span className="truncate">
          {trophyMusic.title || (player.playing ? "NOW PLAYING" : "MUSIC")}
        </span>
      </p>
      {player.needsTap && (
        <button
          type="button"
          onClick={player.enableSound}
          className="px-frame-flat mt-3 inline-flex min-h-10 items-center gap-2 bg-butter px-3 text-sm font-semibold text-ink"
        >
          <PixelIcon name="music" className="size-4 text-roof" />{" "}
          แตะเพื่อเปิดเสียง
        </button>
      )}
    </div>
  );
}

/** ป้ายแขวนบอกโซน (แบบเดียวกับห้อง gallery) */
function HangingSign({
  title,
  christmas,
}: {
  title: string;
  christmas: boolean;
}) {
  return (
    <div className="flex flex-col items-center">
      <span aria-hidden="true" className="flex w-20 justify-between">
        <span className="h-6 w-0.5 bg-wood-dark" />
        <span className="h-6 w-0.5 bg-wood-dark" />
      </span>
      <div className="px-frame relative bg-paper px-4 py-2 text-center">
        {christmas && <Holly className="absolute -top-2 -left-3 w-5" />}
        <p className="font-pixel text-[11px] leading-relaxed whitespace-nowrap text-[#EE018F] sm:text-sm">
          {title}
        </p>
      </div>
    </div>
  );
}

/** ประกายระยิบรอบถ้วย */
const sparkles = [
  { left: "8%", top: "12%", delay: "0s" },
  { left: "84%", top: "4%", delay: "1.1s" },
  { left: "90%", top: "52%", delay: "2s" },
  { left: "2%", top: "60%", delay: "0.6s" },
];

/** ถ้วย 1 ใบบนชั้นวางติดผนัง + ป้ายชื่อรางวัล */
function TrophyShelf({
  t,
  index,
  dims,
  christmas,
  tight = false,
}: {
  t: Trophy;
  index: number;
  dims: CorridorDims;
  christmas: boolean;
  tight?: boolean;
}) {
  const compact = dims.wallH < 320;
  // ขนาดถ้วยอิงความสูงตัวละคร (สูตรเดียวกับใน WalkCorridor) ให้ถ้วยสูงกว่าตัวละครนิดหน่อย
  const charH = dims.floorH * (dims.viewW < 640 ? 0.6 : 0.68);
  const trophyH = Math.round(Math.min(charH * 0.7, dims.wallH * 0.42));
  const shape = t.trophy ?? shapeCycle[index % shapeCycle.length];
  const metal = t.metal ?? metalCycle[index % metalCycle.length];
  const isBand = t.work.trim().toUpperCase() === "4EVE";

  return (
    <figure className="flex w-full flex-col items-center">
      {/* ถ้วย + แสงไฟส่อง + ประกาย */}
      <div
        className="relative flex justify-center"
        style={{ height: trophyH, width: trophyH }}
      >
        <span
          aria-hidden="true"
          className="absolute -inset-x-6 -top-4 bottom-0 bg-[radial-gradient(ellipse_at_50%_60%,rgb(243_207_142/0.55),transparent_65%)]"
        />
        {sparkles.map((s) => (
          <span
            key={s.left}
            aria-hidden="true"
            className="absolute animate-twinkle text-butter"
            style={{ left: s.left, top: s.top, animationDelay: s.delay }}
          >
            <PixelIcon name="star" className="size-3 sm:size-3.5" />
          </span>
        ))}
        <PixelTrophy
          shape={shape}
          metal={metal}
          className="relative h-full w-auto drop-shadow-[3px_4px_0_rgb(74_53_48/0.25)]"
        />
      </div>

      {/* ชั้นวางไม้ (มีพวงคริสต์มาสเล็ก ๆ ช่วงเทศกาล) */}
      <div
        aria-hidden="true"
        className="relative"
        style={{ width: Math.round(trophyH * 1.7) }}
      >
        <div className="h-2.5 bg-wood" />
        <div className="h-1.5 bg-wood-dark" />
        <span className="absolute top-full left-[12%] h-3 w-1.5 bg-wood-dark" />
        <span className="absolute top-full right-[12%] h-3 w-1.5 bg-wood-dark" />
        {christmas && <Holly className="absolute -top-2 -right-2 w-5" />}
      </div>

      {/* ป้ายชื่อรางวัล */}
      <figcaption
        className={`${tight ? "mt-2" : "mt-5"} w-full max-w-72 bg-paper px-3 text-center shadow-[3px_4px_0_0_rgb(74_53_48/0.25)] ${compact ? "py-1.5" : tight ? "py-2" : "py-2.5"}`}
      >
        {!compact && (
          <p className="text-[11px] leading-snug font-semibold text-ink/60 sm:text-xs">
            {t.event}
          </p>
        )}
        <p
          className={`leading-snug font-bold text-ink ${compact ? "text-xs" : "mt-0.5 text-sm sm:text-base"}`}
        >
          {t.award}
        </p>
        <p className="mt-1.5">
          <span
            className={`inline-flex max-w-full items-center gap-1 rounded-[2px] px-2 py-0.5 text-xs font-semibold ${
              isBand ? "bg-blush/70 text-ink" : "bg-dusty/60 text-ink"
            }`}
          >
            <PixelIcon
              name={isBand ? "heart" : "music"}
              className="size-3 shrink-0 text-roof"
            />
            <span className="truncate">{t.work}</span>
          </span>
        </p>
      </figcaption>
    </figure>
  );
}

/**
 * วัดความสูงจริงของคอลัมน์ถ้วยแบบ 2 ชั้น (ชื่อรางวัลยาวไม่เท่ากัน 1–3 บรรทัด คำนวณล่วงหน้าไม่แม่น)
 * ถ้ามีคอลัมน์ไหนสูงเกินผนัง → onTooTall ให้กลับไปใช้คอลัมน์ละ 1
 * วัดก่อนวาดจอ (ไม่กระพริบ) และวัดซ้ำตอนฟอนต์โหลดเสร็จ เพราะตัวอักษรเปลี่ยนความสูงป้ายชื่อ
 */
function StackFitCheck({ wallH, onTooTall }: { wallH: number; onTooTall: () => void }) {
  useLayoutEffect(() => {
    const check = () => {
      const stacks = document.querySelectorAll<HTMLElement>("[data-trophy-stack]");
      const tooTall = [...stacks].some((el) => {
        const kids = [...el.children] as HTMLElement[];
        const gap = parseFloat(getComputedStyle(el).rowGap) || 0;
        const used = kids.reduce((h, k) => h + k.offsetHeight, 0) + gap * (kids.length - 1);
        return used > wallH;
      });
      if (tooTall) onTooTall();
    };
    check();
    let live = true;
    void document.fonts?.ready.then(() => live && check());
    return () => {
      live = false;
    };
  });
  return null;
}

export default function TrophyRoom() {
  const { christmas } = useSeason();
  const player = useMusicPlayer(queue);
  const [entered, setEntered] = useState(!player.hasAny);
  // ขนาดจอที่วัดแล้วว่าวาง 2 ชั้นไม่พอ (ดู StackFitCheck)
  const [tooTallAt, setTooTallAt] = useState<string | null>(null);

  return (
    <>
      {player.hasAny && (
        <EntryGate
          open={!entered}
          icon="crown"
          title="Trophy room"
          subtitle="เก่งขนาดนี้ รางวัลจะขนาดไหนกันนะ"
          button="เข้าชมห้องรางวัล"
          note="ระหว่างเดินชมมีเพลงเปิดอยู่ด้วยน้า"
          onEnter={() => {
            // เริ่มเล่นในจังหวะที่ผู้ใช้กด เบราว์เซอร์จะยอมให้มีเสียง
            player.play(queue[0].id);
            setEntered(true);
          }}
        />
      )}
      <WalkCorridor
        title="TROPHY ROOM"
        icon="crown"
        label="ทางเดินชมถ้วยรางวัล ใช้ปุ่มลูกศรซ้ายขวาเพื่อเดิน"
        blocked={!entered}
      >
        {(dims) => {
          const narrow = dims.viewW < 640;
          // ชื่อรางวัลบางอันยาวมาก คอลัมน์กว้างหน่อยจะได้ไม่ขึ้นหลายบรรทัดจนล้นผนัง
          const colW = Math.round(
            narrow ? Math.min(dims.viewW * 0.7, 270) : 300,
          );
          const gap = narrow ? 28 : 56;
          const wall = { marginTop: dims.topH, height: dims.wallH };
          // คอลัมน์ละ 2 รางวัล (บน-ล่าง) ถ้าผนังสูงพอ ไม่งั้น (เช่น มือถือแนวนอน) คอลัมน์ละ 1
          const charH = dims.floorH * (narrow ? 0.6 : 0.68);
          const trophyH = Math.min(charH * 0.7, dims.wallH * 0.42);
          const stackGap = narrow ? 10 : 24;
          // ประมาณคร่าว ๆ ก่อนว่าพอจะวาง 2 ชั้นได้ไหม (ถ้วย + ชั้นวาง + ระยะ + ป้ายชื่อ 1 บรรทัด)
          // ส่วนที่ใกล้เส้นแบ่ง ให้ useLayoutEffect ด้านบนวัดของจริงตัดสินอีกที
          const unitH = trophyH + 14 + 8 + 80;
          const layoutKey = `${dims.viewW}x${dims.wallH}`;
          const perCol =
            dims.wallH >= unitH * 2 + stackGap && tooTallAt !== layoutKey ? 2 : 1;

          const columns: { t: Trophy; index: number }[][] = [];
          trophies.forEach((t, index) => {
            if (index % perCol === 0) columns.push([]);
            columns[columns.length - 1].push({ t, index });
          });
          return (
            <>
              {perCol === 2 && (
                <StackFitCheck
                  wallH={dims.wallH}
                  onTooTall={() => setTooTallAt(layoutKey)}
                />
              )}
              {/* ป้ายต้อนรับ */}
              <div
                data-col
                className="relative z-10 flex shrink-0 flex-col"
                style={{ width: Math.min(dims.viewW * 0.78, 360) }}
              >
                <div
                  className="flex flex-col items-center justify-center text-center"
                  style={wall}
                >
                  <HangingSign title="TROPHY ROOM" christmas={christmas} />
                  <p className="mt-5 max-w-80 text-sm font-bold text-ink/75 sm:text-base [@media(max-height:500px)]:hidden">
                    รางวัลทั้งหมด {trophies.length} รางวัล
                  </p>
                  <p className="mt-5 max-w-80 text-xs font-bold text-ink/75 sm:text-base [@media(max-height:500px)]:hidden">
                    หากมีข้อมูลตรงไหนผิดพลาด <br />
                    สามารถแจ้งแก้ไขหลังไมค์ได้เลยนะคะ 𑣲ᢉ𐭩
                  </p>
                  <p className="mt-6 inline-flex items-center gap-2 rounded-[2px] bg-paper/90 px-3 py-1.5 text-sm font-semibold shadow-[2px_2px_0_0_rgb(74_53_48/0.25)] [@media(max-height:500px)]:hidden">
                    กด
                    <PixelIcon
                      name="prev"
                      className="size-4 animate-bob text-roof"
                    />
                    <PixelIcon
                      name="next"
                      className="size-4 animate-bob text-roof"
                    />
                    เพื่อเดินชม
                  </p>
                </div>
              </div>

              {/* ทีวีเล่นเพลงประจำห้อง */}
              {player.hasAny && (
                <div
                  data-col
                  className="relative z-10 flex shrink-0 flex-col"
                  style={{ marginLeft: gap }}
                >
                  <div
                    className="flex flex-col items-center justify-center"
                    style={wall}
                  >
                    <TrophyTV player={player} />
                  </div>
                </div>
              )}

              {/* ถ้วยรางวัล */}
              {columns.map((group, i) => (
                <div
                  key={`${group[0].t.event}-${group[0].t.award}`}
                  data-col
                  className="relative z-10 flex shrink-0 flex-col"
                  style={{ width: colW, marginLeft: gap }}
                >
                  <div
                    data-trophy-stack
                    className="flex flex-col items-center justify-center"
                    style={{ ...wall, gap: stackGap }}
                  >
                    {group.map(({ t, index }) => (
                      <TrophyShelf
                        key={`${t.event}-${t.award}`}
                        t={t}
                        index={index}
                        dims={dims}
                        christmas={christmas}
                        tight={perCol === 2}
                      />
                    ))}
                  </div>
                  {/* ของตกแต่งบนพื้นทุก ๆ 2 คอลัมน์ */}
                  {i % 2 === 1 && (
                    <span
                      aria-hidden="true"
                      className="absolute translate-x-1/2"
                      style={{ bottom: dims.floorH * 0.55, right: -gap / 2 }}
                    >
                      {christmas && i % 4 === 1 ? (
                        <ChristmasTree className="h-20 sm:h-24" />
                      ) : (
                        <Plant className="origin-bottom scale-125" />
                      )}
                    </span>
                  )}
                </div>
              ))}

              {/* ท้ายทาง */}
              <div
                data-col
                className="relative z-10 flex shrink-0 flex-col"
                style={{ width: 240, marginLeft: gap * 1.5 }}
              >
                <div
                  className="flex flex-col items-center justify-center text-center"
                  style={wall}
                >
                  <HangingSign title="MORE TO COME..." christmas={christmas} />
                  <p className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-ink/70">
                    <PixelIcon
                      name="star"
                      className="size-3.5 animate-twinkle text-butter"
                    />
                    และยังมีอีกมากมายในอนาคต ♡⸝⸝
                    <PixelIcon
                      name="star"
                      className="size-3.5 animate-twinkle text-butter"
                    />
                  </p>
                </div>
              </div>
            </>
          );
        }}
      </WalkCorridor>
    </>
  );
}
