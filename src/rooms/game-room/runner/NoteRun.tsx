import { useEffect, useMemo, useRef, useState } from "react";
import { RoomScene } from "../../../components/RoomScene";
import { PixelButton } from "../../../components/PixelButton";
import { PixelIcon } from "../../../components/PixelIcon";
import { Plant } from "../../../components/decor/Decor";
import { Modal } from "../../../components/Modal";
import { members } from "../../../data/members";
import { useLeaderboard } from "../../../hooks/useLeaderboard";
import { NameTakenError } from "../../../services/types";
import { RUN_NAME_MAX_LENGTH, RUN_TOP_SIZE } from "../../../config/site";
import { H, RunnerGame, SCALE, W, loadSprite } from "./engine";

const BEST_KEY = "note-run-best";
const MEMBER_KEY = "note-run-member";
const NAME_KEY = "note-run-name";

/** คนที่มีรูปในเกม (members.ts → gameSprite) */
const runners = members.filter((m): m is typeof m & { gameSprite: string } =>
  Boolean(m.gameSprite),
);

/** กติกาและข้อมูลเกม: เปิดอัตโนมัติทุกครั้งที่เข้าหน้าเกม และเปิดซ้ำได้จากปุ่ม "กติกา" */
function RulesModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title="กติไก่ ฟีฟ วิ่ง ฟีฟ!"
      className="animate-zoom"
    >
      <div className="space-y-4 text-sm leading-relaxed sm:text-base">
        <section>
          <h3 className="mb-1.5 flex items-center gap-1.5 font-bold">
            <PixelIcon name="next" className="size-4 -rotate-90 text-roof" />{" "}
            วิธีเล่น
          </h3>
          <ul className="list-disc space-y-1 pl-5">
            <li>แตะที่จอเกมหรือปุ่ม JUMP เพื่อกระโดด</li>
            <li>แตะซ้ำ 2 ครั้งเพื่อกระโดด 2 รอบ</li>
            <li>เก็บ 4EVE เพื่อเพิ่มคะแนนพิเศษ</li>
            <li>หวังว่าทุกคนจะสนุกน้า enjoy คับบ!</li>
          </ul>
        </section>
        <section>
          <h3 className="mb-1.5 flex items-center gap-1.5 font-bold">
            <PixelIcon name="crown" className="size-4 text-glow" /> ตารางอันดับ
            TOP {RUN_TOP_SIZE}
          </h3>
          <p className="rounded-[2px] bg-butter/40 p-3">
            เนื่องจากระบบไม่มี Login หากผู้เล่นได้คะแนนติด Top
            จะต้องตั้งชื่อไม่ให้ซ้ำกับ 10 อันดับแรก
            รวมถึงตัวของผู้เล่นเองที่เคยตั้งไว้ก่อนหน้าด้วยนะคะ
            <br />
            <span className="text-red-400">*** </span>
            ขออนุญาตลบรายชื่อที่มีความสุ่มเสี่ยงหรือไม่เหมาะสม
            รวมถึงชื่อที่มีคำหยาบหรือถ้อยคำไม่สุภาพออกนะคะ
            เพื่อให้กิจกรรมเป็นพื้นที่ที่น่ารักและเหมาะสมสำหรับทุกคนน้า
            <br />
            ⸜(｡˃ ᵕ ˂ )⸝♡ ⸜(｡˃ ᵕ ˂ )⸝♡ ⸜(｡˃ ᵕ ˂ )⸝♡
          </p>
        </section>
        <div className="flex justify-center pt-1">
          <PixelButton onClick={onClose} autoFocus>
            เลือกตัวละคร
          </PixelButton>
        </div>
      </div>
    </Modal>
  );
}

function readNumber(key: string) {
  try {
    return Number(localStorage.getItem(key)) || 0;
  } catch {
    return 0;
  }
}

function save(key: string, value: string) {
  try {
    localStorage.setItem(key, value);
  } catch {
    // โหมดส่วนตัว ฯลฯ: ไม่บันทึกก็ได้
  }
}

type Phase = "ready" | "playing" | "over";
type SubmitState = "idle" | "saving" | "saved" | "missed" | "error" | "taken";

export default function NoteRun() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const gameRef = useRef<RunnerGame | null>(null);
  const [phase, setPhase] = useState<Phase>("ready");
  const [rulesOpen, setRulesOpen] = useState(true);
  const [score, setScore] = useState(0);
  const [best, setBest] = useState(() => readNumber(BEST_KEY));
  const [newBest, setNewBest] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const board = useLeaderboard();
  const [playerName, setPlayerName] = useState(() => {
    try {
      return localStorage.getItem(NAME_KEY) ?? "";
    } catch {
      return "";
    }
  });
  const [submitState, setSubmitState] = useState<SubmitState>("idle");
  const [savedId, setSavedId] = useState<string | null>(null);
  const [memberId, setMemberId] = useState(() => {
    try {
      const saved = localStorage.getItem(MEMBER_KEY);
      if (runners.some((m) => m.id === saved)) return saved!;
    } catch {
      // ใช้คนแรก
    }
    return runners[0].id;
  });
  const member = runners.find((m) => m.id === memberId) ?? runners[0];
  const sprite = useMemo(() => loadSprite(member.gameSprite), [member]);

  // สร้างเกมครั้งเดียว
  const bestRef = useRef(best);
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const game = new RunnerGame(canvas, sprite, (s, secs) => {
      setScore(s);
      setSeconds(secs);
      const isNew = s > bestRef.current;
      setNewBest(isNew);
      if (isNew) {
        bestRef.current = s;
        setBest(s);
        save(BEST_KEY, String(s));
      }
      setPhase("over");
    });
    gameRef.current = game;
    return () => game.destroy();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    gameRef.current?.setSprite(sprite);
  }, [sprite]);

  const start = () => {
    setSubmitState("idle");
    gameRef.current?.start();
    setPhase("playing");
  };

  // คีย์บอร์ด: Space / ↑ / W = กระโดด, Enter = เริ่มใหม่
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.repeat) return;
      // กำลังพิมพ์ชื่อในช่องกรอก: ไม่ต้องกระโดด / เริ่มใหม่
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement
      )
        return;
      const jumpKey =
        e.code === "Space" || e.code === "ArrowUp" || e.code === "KeyW";
      if (phase === "playing" && jumpKey) {
        e.preventDefault();
        gameRef.current?.jump();
      } else if (
        phase === "over" &&
        (e.code === "Enter" || e.code === "Space")
      ) {
        e.preventDefault();
        start();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const canSubmit =
    phase === "over" &&
    submitState !== "saved" &&
    submitState !== "missed" &&
    board.qualifies(score);
  const myRank = savedId ? board.top.findIndex((e) => e.id === savedId) + 1 : 0;
  const nameTaken = board.nameTaken(playerName);

  const submitScore = async () => {
    const name = playerName.trim();
    if (!name || nameTaken || submitState === "saving") return;
    setSubmitState("saving");
    save(NAME_KEY, name);
    try {
      const entry = await board.submit({
        name,
        memberId: member.id,
        score,
        seconds,
      });
      if (entry) {
        setSavedId(entry.id);
        setSubmitState("saved");
      } else setSubmitState("missed"); // มีคนแซงไปก่อนระหว่างกรอกชื่อ
    } catch (e) {
      // มีคนใช้ชื่อนี้บันทึกไปก่อนระหว่างกรอก
      setSubmitState(e instanceof NameTakenError ? "taken" : "error");
    }
  };

  const pickMember = (id: string) => {
    setMemberId(id);
    save(MEMBER_KEY, id);
  };

  return (
    <RoomScene
      title="ฟีฟ วิ่ง ฟีฟ!"
      emblem="music"
      description="วิ่งให้สนุก พากล้วย เอ้ย หมูเต๊ะไปให้ไกลที่สุด!!!"
      backTo="/room/game"
      floor={
        <div className="relative mx-auto flex max-w-3xl items-end justify-between">
          <Plant className="mb-2 origin-bottom scale-125" />
          <Plant className="mb-2 origin-bottom scale-125" />
        </div>
      }
    >
      <div className="mx-auto max-w-3xl">
        <div className="mb-2 flex items-center justify-between px-1 text-sm font-semibold">
          <span className="inline-flex items-center gap-1.5">
            <PixelIcon name="crown" className="size-4 text-roof" /> สถิติ {best}
          </span>
          {/* <span className="text-ink/60">{member.name}</span> */}
          <button
            type="button"
            onClick={() => setRulesOpen(true)}
            disabled={phase === "playing"}
            className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-[2px] px-2 underline-offset-2 hover:underline disabled:cursor-default disabled:opacity-40"
          >
            <PixelIcon name="question" className="size-4 text-roof" /> กติไก่
          </button>
        </div>

        <div
          className="px-frame relative touch-manipulation bg-ink select-none [-webkit-touch-callout:none] [-webkit-user-select:none]"
          onContextMenu={(e) => e.preventDefault()}
          onPointerDown={(e) => {
            if (phase !== "playing") return;
            e.preventDefault();
            gameRef.current?.jump();
          }}
        >
          <canvas
            ref={canvasRef}
            width={W * SCALE}
            height={H * SCALE}
            className="block aspect-[4/3] w-full"
            aria-label="จอเกม FEVE RUN"
          />

          {phase === "ready" && (
            <div className="absolute inset-0 flex flex-col gap-2 bg-ink/45 p-2 sm:gap-3 sm:p-4">
              {/* คนที่เลือก: รูปใหญ่ + ชื่อ + คำบรรยาย */}
              <div className="flex min-h-0 flex-1 items-center justify-center gap-3 sm:gap-6">
                <div className="relative h-full w-[30%] max-w-40 shrink-0">
                  <img
                    key={member.id}
                    src={member.gameSprite}
                    alt={member.name}
                    draggable={false}
                    className="absolute inset-0 m-auto h-full w-full animate-pop object-contain drop-shadow-[0_6px_0_rgb(74_53_48/0.35)] [image-rendering:auto]"
                  />
                </div>
                <div
                  key={`bio-${member.id}`}
                  className="px-frame-flat max-w-[55%] animate-pop bg-paper px-3 py-2 text-left text-ink sm:max-w-xs sm:px-4 sm:py-3"
                >
                  <p className="font-pixel text-[10px] leading-relaxed text-roof sm:text-sm">
                    {member.name}
                  </p>
                  {member.gameBio && (
                    <p className="mt-1 text-xs leading-snug whitespace-pre-line sm:mt-2 sm:text-base">
                      {member.gameBio.replace(/<br\s*\/?>/gi, "\n")}
                    </p>
                  )}
                </div>
              </div>

              {/* ตัวเลือกด้านล่าง + ปุ่มเริ่ม */}
              <div className="flex items-center justify-center gap-2 sm:gap-4">
                <ul
                  className="flex justify-center gap-1 sm:gap-2"
                  aria-label="เลือกคนวิ่ง"
                >
                  {runners.map((m) => (
                    <li key={m.id}>
                      <button
                        type="button"
                        onClick={() => pickMember(m.id)}
                        aria-label={m.name}
                        aria-pressed={m.id === memberId}
                        title={m.name}
                        className={`flex h-12 w-6 items-center justify-center overflow-hidden rounded-[2px] sm:h-16 sm:w-9 ${
                          m.id === memberId
                            ? "bg-butter ring-2 ring-paper"
                            : "bg-paper/70 hover:bg-paper"
                        }`}
                      >
                        <img
                          src={m.gameSprite}
                          alt=""
                          draggable={false}
                          className="block h-11 w-5 object-contain [image-rendering:auto] sm:h-[3.75rem] sm:w-8"
                        />
                      </button>
                    </li>
                  ))}
                </ul>
                <PixelButton onClick={start} className="shrink-0">
                  <PixelIcon name="next" className="size-4" /> เริ่มวิ่ง
                </PixelButton>
              </div>
            </div>
          )}

          {phase === "over" && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-ink/55 p-3 text-center text-paper">
              <p className="font-pixel text-base sm:text-2xl">GAME OVER</p>
              <p className="font-pixel text-sm sm:text-lg">{score}</p>
              {newBest && (
                <p className="animate-pop rounded-[2px] bg-butter px-2 text-sm font-bold text-ink">
                  สถิติใหม่!
                </p>
              )}

              {/* ติดอันดับ: กรอกชื่อลงตาราง */}
              {canSubmit && (
                <form
                  className="flex w-full max-w-xs flex-col items-center gap-1.5"
                  onSubmit={(e) => {
                    e.preventDefault();
                    submitScore();
                  }}
                >
                  <p className="text-xs font-semibold text-butter sm:text-sm">
                    ติด TOP {RUN_TOP_SIZE}! ใส่ชื่อลงตารางอันดับ
                  </p>
                  <div className="flex w-full gap-1.5">
                    <input
                      value={playerName}
                      onChange={(e) => {
                        setPlayerName(
                          e.target.value.slice(0, RUN_NAME_MAX_LENGTH),
                        );
                        if (submitState === "taken") setSubmitState("idle");
                      }}
                      aria-invalid={nameTaken}
                      maxLength={RUN_NAME_MAX_LENGTH}
                      placeholder="ชื่อของคุณ"
                      aria-label="ชื่อที่จะโชว์ในตารางอันดับ"
                      className="min-h-10 min-w-0 flex-1 rounded-[2px] bg-paper px-2 text-base text-ink outline-none focus:ring-2 focus:ring-butter"
                    />
                    <button
                      type="submit"
                      disabled={
                        !playerName.trim() ||
                        nameTaken ||
                        submitState === "saving"
                      }
                      className="min-h-10 shrink-0 rounded-[2px] bg-butter px-3 text-sm font-bold text-ink disabled:opacity-50"
                    >
                      {submitState === "saving" ? "กำลังบันทึก…" : "บันทึก"}
                    </button>
                  </div>
                  {nameTaken && (
                    <p className="text-xs text-blush" aria-live="polite">
                      ชื่อนี้มีในตารางอันดับแล้ว ลองชื่ออื่นนะ
                    </p>
                  )}
                  {submitState === "error" && (
                    <p className="text-xs text-blush">
                      บันทึกไม่สำเร็จ ลองอีกครั้งนะ
                    </p>
                  )}
                </form>
              )}
              {submitState === "saved" && myRank > 0 && (
                <p className="animate-pop rounded-[2px] bg-mint px-2 text-sm font-bold text-ink">
                  บันทึกแล้ว! ได้อันดับที่ {myRank}
                </p>
              )}
              {submitState === "missed" && (
                <p className="text-xs text-paper/80">
                  เสียดาย มีคนแซงไปก่อน ไม่ติดอันดับแล้ว
                </p>
              )}

              <div className="mt-1 flex flex-wrap justify-center gap-2">
                <PixelButton onClick={start} autoFocus={!canSubmit}>
                  เล่นอีกครั้ง
                </PixelButton>
                <PixelButton
                  variant="secondary"
                  onClick={() => {
                    gameRef.current?.idle();
                    setPhase("ready");
                  }}
                >
                  กลับ
                </PixelButton>
              </div>
            </div>
          )}
        </div>

        {/* ปุ่มกระโดดใต้จอ (ทุกอุปกรณ์ จอสัมผัสสูงกว่าให้กดง่าย) */}
        <button
          type="button"
          disabled={phase !== "playing"}
          onPointerDown={(e) => {
            if (phase !== "playing") return;
            e.preventDefault();
            gameRef.current?.jump();
          }}
          onContextMenu={(e) => e.preventDefault()}
          aria-label="กระโดด"
          className="px-frame-flat mt-4 flex min-h-14 w-[calc(100%-8px)] cursor-pointer pointer-coarse:min-h-20 touch-manipulation items-center justify-center gap-2 bg-butter font-pixel text-base text-ink select-none [-webkit-touch-callout:none] [-webkit-user-select:none] active:translate-y-1 active:bg-glow disabled:cursor-default disabled:opacity-40"
        >
          <PixelIcon name="next" className="size-5 -rotate-90" /> JUMP
        </button>

        {/* ตารางอันดับ */}
        <section
          aria-labelledby="run-top-title"
          className="px-frame mx-auto mt-8 max-w-md bg-paper p-4 text-ink sm:p-5"
        >
          <h2
            id="run-top-title"
            className="flex items-center justify-center gap-2 font-pixel text-sm sm:text-base"
          >
            <PixelIcon name="crown" className="size-4 text-glow" /> TOP{" "}
            {RUN_TOP_SIZE}
          </h2>
          {board.status === "loading" && (
            <p className="mt-4 text-center text-sm text-ink/60">
              กำลังโหลดอันดับ…
            </p>
          )}
          {board.status === "error" && (
            <p className="mt-4 text-center text-sm">
              โหลดอันดับไม่สำเร็จ{" "}
              <button
                type="button"
                onClick={board.reload}
                className="font-semibold underline"
              >
                ลองใหม่
              </button>
            </p>
          )}
          {board.status === "ready" && board.top.length === 0 && (
            <p className="mt-4 text-center text-sm text-ink/60">
              ยังไม่มีใครติดอันดับ เป็นคนแรกเลย!
            </p>
          )}
          {board.status === "ready" && board.top.length > 0 && (
            <ol className="mt-4 space-y-1.5">
              {board.top.map((e, i) => {
                const runner = runners.find((m) => m.id === e.memberId);
                const mine = e.id === savedId;
                return (
                  <li
                    key={e.id}
                    className={`flex items-center gap-2 rounded-[2px] px-2 py-1 ${mine ? "animate-pop bg-butter" : i % 2 ? "bg-wall-dark/50" : ""}`}
                  >
                    <span
                      className={`w-6 shrink-0 text-center font-pixel text-xs ${i < 3 ? "text-roof" : "text-ink/60"}`}
                    >
                      {i + 1}
                    </span>
                    {runner ? (
                      <img
                        src={runner.gameSprite}
                        alt={runner.name}
                        title={runner.name}
                        className="h-8 w-3 shrink-0 object-contain [image-rendering:auto]"
                      />
                    ) : (
                      <span className="w-3 shrink-0" />
                    )}
                    <span className="min-w-0 flex-1 truncate font-semibold">
                      {e.name}
                    </span>
                    <span className="shrink-0 font-pixel text-xs">
                      {e.score}
                    </span>
                  </li>
                );
              })}
            </ol>
          )}
        </section>

        {/* รูปพิเศษของคนที่เลือก (members.ts → gameExtra) โชว์ตลอดจนกว่าจะเปลี่ยนคน */}
        {member.gameExtra && (
          <div key={member.id} className="mt-6 flex justify-center">
            <img
              src={member.gameExtra}
              alt={`รูปพิเศษของ ${member.name}`}
              draggable={false}
              className="px-frame block w-full max-w-xs animate-pop bg-paper [image-rendering:auto]"
            />
          </div>
        )}

        {/* <p className="mt-4 text-center text-sm text-ink/70">
          เก็บโลโก้ 4EVE 1 อัน = 5 คะแนน · สถิติเก็บไว้ในเครื่องนี้ ·{' '}
          <Link to="/room/game" className="font-semibold underline">
            กลับห้องเกม
          </Link>
        </p> */}
      </div>
      <RulesModal open={rulesOpen} onClose={() => setRulesOpen(false)} />
    </RoomScene>
  );
}
