import { useMemo, useState, type CSSProperties, type RefObject } from "react";
import { RoomScene } from "../../components/RoomScene";
import { PixelButton } from "../../components/PixelButton";
import { PixelIcon } from "../../components/PixelIcon";
import { Plant } from "../../components/decor/Decor";
import { ChristmasTree, Holly } from "../../components/decor/Christmas";
import { songs } from "../../data/songs";
import { useSongLikes } from "../../hooks/useSongLikes";
import { useSeason } from "../../theme/season";
import { rankSongs, type RankedSong } from "./rank";
import { PauseIcon, SongRow, medal } from "./SongRow";
import { RecordPlayer, Vinyl } from "./Vinyl";
import { useMusicPlayer, type Playable } from "./useMusicPlayer";
import { EntryGate } from "../debut-gallery/EntryGate";
import { parseYoutube, toSeconds } from "../../lib/youtube";

/** เพลงที่ใส่ลิงก์ YouTube แล้ว (แปลงลิงก์ครั้งเดียว) */
const videoOf = new Map(
  songs.flatMap((s) => {
    const yt = parseYoutube(s.youtube);
    return yt.id
      ? [
          [
            s.id,
            { videoId: yt.id, start: toSeconds(s.start) ?? yt.t ?? 0 },
          ] as const,
        ]
      : [];
  }),
);

/** สีฉลากแผ่นเสียงของอันดับ 1–3 */
const labelColor: Record<number, string> = {
  1: "var(--color-butter)",
  2: "var(--color-blush)",
  3: "var(--color-sage)",
};

/** แผ่นเสียงใส่กรอบไม้ติดผนัง สำหรับ 3 อันดับแรก */
function RecordFrame({
  song,
  big = false,
}: {
  song: RankedSong;
  big?: boolean;
}) {
  return (
    <li
      className={`flex min-w-0 flex-1 flex-col items-center ${big ? "" : "mt-6 sm:mt-10"}`}
    >
      {/* ตะปู */}
      <span aria-hidden="true" className="mb-1 size-2 bg-wood-dark/80" />
      <div
        className="w-full max-w-44 bg-wood-dark p-1.5 shadow-[4px_7px_0_0_rgb(74_53_48/0.28)] sm:p-2"
        style={{
          rotate: big ? "0deg" : song.rank === 2 ? "-1.5deg" : "1.5deg",
        }}
      >
        <div className="grid aspect-square place-items-center bg-paper p-2 sm:p-3">
          <Vinyl
            label={labelColor[song.rank]}
            spin={big}
            className="size-full"
          />
        </div>
      </div>
      <span
        className={`mt-3 inline-flex items-center gap-1 px-2 py-0.5 font-pixel text-[10px] shadow-[2px_2px_0_0_rgb(74_53_48/0.2)] sm:text-xs ${medal[song.rank]}`}
      >
        {song.rank === 1 && <PixelIcon name="crown" className="size-3.5" />}
        {song.rank}
      </span>
      <p className="mt-1.5 line-clamp-2 max-w-44 text-center text-sm leading-snug font-bold text-ink sm:text-base">
        {song.title}
      </p>
      <p className="mt-0.5 inline-flex items-center gap-1 text-sm font-semibold text-roof">
        <PixelIcon name="heart" className="size-3.5" />
        <span className="text-ink tabular-nums">
          {song.likes.toLocaleString("th-TH")}
        </span>
      </p>
    </li>
  );
}

/** โน้ตเพลงลอยขึ้นจากเครื่องเล่นแผ่นเสียง */
const notes = [
  { left: "20%", delay: "0s", drift: "-8px", icon: "music" as const },
  { left: "55%", delay: "1.3s", drift: "10px", icon: "heart" as const },
  { left: "80%", delay: "2.4s", drift: "-6px", icon: "music" as const },
];

/**
 * ทีวีตั้งพื้นแบบโบราณ (ตู้ไม้) + เครื่องเล่นแผ่นเสียงวางข้างบน
 * จอข้างในคือตัวเล่น YouTube ตัวเดียวทั้งห้อง
 * (YouTube กำหนดให้ตัวเล่นต้องมองเห็นได้ และกว้าง-สูงอย่างน้อย 200px ห้ามย่อเล็กกว่านี้หรือซ่อน)
 */
function TV({
  hostRef,
  playing,
}: {
  hostRef: RefObject<HTMLDivElement | null>;
  playing: boolean;
}) {
  return (
    // ยกขึ้นไปทับผนังไม้นิดหน่อย ให้ดูเหมือนตั้งชิดผนัง
    <div className="relative -mt-28 flex flex-col items-center">
      {/* เครื่องเล่นแผ่นเสียงบนตู้ทีวี + โน้ตลอยตอนเพลงเล่น */}
      <span className="relative mb-[-2px]">
        {playing &&
          notes.map((n) => (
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
              <PixelIcon name={n.icon} className="size-3.5" />
            </span>
          ))}
        <RecordPlayer spinning={playing} className="w-24 sm:w-28" />
      </span>
      {/* ตู้ทีวี */}
      <div className="border-4 border-wood-dark bg-wood p-2 shadow-[5px_8px_0_0_rgb(74_53_48/0.28)]">
        <div className="bg-ink p-1.5">
          <div className="relative size-[200px] overflow-hidden bg-[#3d3132]">
            <div
              ref={hostRef}
              className="absolute inset-0 [&_iframe]:block [&_iframe]:size-full"
            />
            {/* แผ่นใสบัง ใช้ปุ่มของห้องควบคุมแทน */}
            <div aria-hidden="true" className="absolute inset-0" />
          </div>
        </div>
        {/* แผงลำโพง + ปุ่มหมุน */}
        <div aria-hidden="true" className="mt-2 flex items-center gap-2 px-1">
          <span className="h-3 flex-1 bg-[repeating-linear-gradient(90deg,var(--color-wood-dark)_0_2px,transparent_2px_5px)]" />
          <span
            className={`size-2 ${playing ? "animate-twinkle bg-ember" : "bg-wood-dark"}`}
          />
          <span className="size-3 bg-butter shadow-[inset_-2px_-2px_0_0_rgb(74_53_48/0.3)]" />
          <span className="size-3 bg-butter shadow-[inset_-2px_-2px_0_0_rgb(74_53_48/0.3)]" />
        </div>
      </div>
      {/* ขาตู้ */}
      <span aria-hidden="true" className="flex w-[80%] justify-between">
        <span className="h-3 w-2 bg-wood-dark" />
        <span className="h-3 w-2 bg-wood-dark" />
      </span>
    </div>
  );
}

export default function SongRankingRoom() {
  const { christmas } = useSeason();
  const { counts, mine, status, pending, toggle, reload } = useSongLikes();
  const list = useMemo(() => rankSongs(songs, counts), [counts]);
  // ขึ้นชั้นวาง 3 อันดับแรกเมื่อมีคนกดหัวใจแล้ว
  const podium =
    status === "ready" && list[0]?.likes > 0 ? list.slice(0, 3) : [];

  // คิวเพลง = เพลงที่มีลิงก์ เรียงตามอันดับตอนนี้ (เล่นจบ → อันดับถัดไป)
  const queue: Playable[] = useMemo(
    () =>
      list.flatMap((s) =>
        videoOf.has(s.id)
          ? [{ id: s.id, title: s.title, ...videoOf.get(s.id)! }]
          : [],
      ),
    [list],
  );
  const player = useMusicPlayer(queue);
  const [entered, setEntered] = useState(!player.hasAny);
  const nowSong = list.find((s) => s.id === player.current);

  return (
    <RoomScene
      title="Music Room"
      emblem="music"
      description="สามารถกดหัวใจเพื่อโหวตเพลงที่ทุกคนชอบได้เลยน้า"
      floor={
        <>
          <div className="relative mx-auto flex max-w-3xl items-end justify-between">
            <Plant className="mb-1 origin-bottom scale-125" />
            <div className="flex items-end gap-2 sm:gap-4">
              {player.hasAny ? (
                <TV hostRef={player.hostRef} playing={player.playing} />
              ) : (
                <span className="relative">
                  <RecordPlayer spinning={false} className="w-28 sm:w-36" />
                </span>
              )}
              {christmas ? (
                <ChristmasTree className="h-24 sm:h-28" />
              ) : (
                <Plant className="mb-1 origin-bottom scale-125" />
              )}
            </div>
          </div>
          {/* เว้นที่ให้แถบควบคุมเพลงติดล่างจอ ไม่บังทีวี */}
          {player.hasAny && <div aria-hidden="true" className="h-8 sm:h-12" />}
        </>
      }
    >
      {/* หน้าต่างต้อนรับ: กดแล้วเริ่มเล่นเพลงอันดับ 1 พร้อมเสียง (เบราว์เซอร์ต้องให้ผู้ใช้กดก่อน) */}
      {player.hasAny && (
        <EntryGate
          open={!entered}
          icon="music"
          title="Music room"
          subtitle={
            <>
              ห้องจัดเก็บเสียงเพลงของ 4EVE <br /> สามารถกด ♡ เพื่อ like <br />{" "}
              และกดอีกครั้งเพื่อ unlike ได้
            </>
          }
          button="เข้าห้องเพลง"
          note="เพลงอันดับ 1 จะถูกเล่นอัตโนมัติเมื่อเข้าห้อง"
          onEnter={() => {
            if (queue[0]) player.play(queue[0].id);
            setEntered(true);
          }}
        />
      )}

      {/* 3 อันดับแรก: แผ่นเสียงใส่กรอบ เรียง 2 – 1 – 3 */}
      {podium.length > 0 && (
        <section
          aria-label="3 อันดับเพลงที่ได้หัวใจมากที่สุด"
          className="mx-auto max-w-xl"
        >
          <ol className="flex items-start justify-center gap-3 sm:gap-8">
            {[podium[1], podium[0], podium[2]].filter(Boolean).map((s) => (
              <RecordFrame key={s.id} song={s} big={s.rank === 1} />
            ))}
          </ol>
          {/* ชั้นวางไม้ */}
          <div
            aria-hidden="true"
            className="mt-4 h-3 border-b-4 border-wood-dark bg-wood shadow-[0_6px_0_0_rgb(74_53_48/0.15)]"
          />
        </section>
      )}

      {/* รายชื่อเพลงทั้งหมด: กระดาษในกรอบไม้ */}
      <section
        aria-label="รายชื่อเพลงทั้งหมด"
        className={`mx-auto max-w-2xl ${podium.length ? "mt-12 sm:mt-14" : ""}`}
      >
        <div className="flex flex-col items-center">
          <span aria-hidden="true" className="mb-1 size-2 bg-wood-dark/80" />
          <div className="relative w-full bg-wood-dark p-2 shadow-[6px_10px_0_0_rgb(74_53_48/0.3)] sm:p-3">
            {christmas && (
              <Holly className="absolute -top-2.5 -left-3 z-10 w-7" />
            )}
            <div className="bg-paper px-3 pt-4 pb-2 sm:px-6 sm:pt-5">
              <h2 className="flex items-center justify-center gap-2 text-center font-pixel text-[11px] leading-relaxed text-roof sm:text-sm">
                <PixelIcon name="music" className="size-4" />
                SONG LIST
                <PixelIcon name="music" className="size-4" />
              </h2>
              <p className="mt-1 text-center text-xs text-ink/55 sm:text-sm">
                {songs.length} เพลง · เรียงตามหัวใจ
              </p>

              {status === "error" ? (
                <div className="py-12 text-center text-ink">
                  <p className="font-semibold">โหลดจำนวนหัวใจไม่สำเร็จ</p>
                  <PixelButton
                    variant="secondary"
                    className="mt-4"
                    onClick={reload}
                  >
                    ลองโหลดอีกครั้ง
                  </PixelButton>
                </div>
              ) : (
                <ol
                  className={`mt-3 ${status === "loading" ? "opacity-60" : ""}`}
                  aria-busy={status === "loading"}
                >
                  {list.map((s) => (
                    <SongRow
                      key={s.id}
                      song={s}
                      liked={mine.has(s.id)}
                      busy={pending.has(s.id) || status === "loading"}
                      onToggle={() => toggle(s.id)}
                      onPlay={
                        videoOf.has(s.id) ? () => player.play(s.id) : undefined
                      }
                      isCurrent={player.current === s.id}
                      isPlaying={player.current === s.id && player.playing}
                    />
                  ))}
                </ol>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* แถบควบคุมเพลงติดล่างจอ */}
      {player.hasAny && entered && (
        <>
          <div aria-hidden="true" className="h-16" />
          <nav
            aria-label="ควบคุมเพลง"
            className="fixed inset-x-0 bottom-0 z-30 border-t-4 border-wood-dark bg-wood pb-[env(safe-area-inset-bottom,0px)] text-paper"
          >
            <div className="mx-auto flex max-w-2xl items-center gap-3 px-3 py-2">
              <Vinyl
                label="var(--color-blush)"
                spin={player.playing}
                className="size-10 shrink-0"
              />
              <div className="min-w-0 flex-1">
                <p className="font-pixel text-[9px] text-butter">
                  {player.playing ? "NOW PLAYING" : "PAUSED"}
                </p>
                <p className="truncate text-sm font-semibold">
                  {nowSong?.title ?? "เลือกเพลงที่อยากฟังได้เลย"}
                </p>
              </div>
              {player.needsTap && (
                <button
                  type="button"
                  onClick={player.enableSound}
                  className="px-frame-flat inline-flex min-h-11 shrink-0 items-center gap-1.5 bg-butter px-2.5 text-sm font-semibold text-ink"
                >
                  <PixelIcon name="music" className="size-4 text-roof" />{" "}
                  เปิดเสียง
                </button>
              )}
              <button
                type="button"
                onClick={player.toggle}
                aria-label={player.playing ? "หยุดเพลง" : "เล่นเพลง"}
                className="px-frame-flat grid size-11 shrink-0 place-items-center bg-paper text-roof active:translate-y-0.5"
              >
                {player.playing ? (
                  <PauseIcon className="size-4" />
                ) : (
                  <PixelIcon name="next" className="size-5" />
                )}
              </button>
              <button
                type="button"
                onClick={player.next}
                aria-label="เพลงถัดไป"
                className="px-frame-flat flex size-11 shrink-0 items-center justify-center bg-paper text-roof active:translate-y-0.5"
              >
                <PixelIcon name="next" className="-mr-1.5 size-4" />
                <PixelIcon name="next" className="size-4" />
              </button>
            </div>
          </nav>
        </>
      )}
    </RoomScene>
  );
}
