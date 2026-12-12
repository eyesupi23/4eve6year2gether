import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { RoomScene } from "../../components/RoomScene";
import { PixelButton } from "../../components/PixelButton";
import { PixelIcon } from "../../components/PixelIcon"; // + type IconName เมื่อเปิด typeInfo
import { Plant } from "../../components/decor/Decor";
import {
  quizQuestions,
  quizRoundSizes,
  type QuizQuestion,
  // type QuizType, // เปิดคู่กับ typeInfo
} from "../../data/quiz";
import { shuffle } from "../../lib/random";

/**
 * ห้องตอบคำถาม: สุ่มลำดับคำถาม → ตอบทีละข้อ (เฉลยทันทีหลังเลือก) → สรุปคะแนน
 * ชุดคำถามแก้ที่ src/data/quiz.ts
 */

// ป้ายแบบคำถาม (ใช้คู่กับส่วนที่คอมเมนต์ไว้ในหน้าเริ่ม/ระหว่างเล่น)
// const typeInfo: Record<QuizType, { label: string; icon: IconName }> = {
//   text: { label: "อ่านแล้วตอบคำถาม", icon: "note" },
//   image: { label: "ดูรูปแล้วตอบคำถาม", icon: "camera" },
//   video: { label: "ดูคลิปแล้วตอบคำถาม", icon: "next" },
//   audio: { label: "ฟังเสียงแล้วตอบคำถาม", icon: "music" },
// };

const choiceKeys = ["A", "B", "C", "D"];

type Answer = { q: QuizQuestion; picked: number };
type Phase =
  | { kind: "start" }
  | { kind: "play"; list: QuizQuestion[] }
  | { kind: "end"; answers: Answer[] };

/**
 * คลิปวิดีโอ: ตัวเล่นแบบเรียบ ๆ ไม่มีแถบควบคุม (ดาวน์โหลด / เลื่อน / ปรับความเร็ว ไม่ได้)
 * กดปุ่ม play เพื่อเล่น, แตะคลิประหว่างเล่น = หยุดชั่วคราว, เล่นจบกดดูซ้ำได้
 * เล่นเฉพาะช่วง start–end ได้
 */
function Clip({ q }: { q: QuizQuestion }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [status, setStatus] = useState<"idle" | "playing" | "paused" | "ended">(
    "idle",
  );

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    // ข้อวิดีโอเล่นแบบไม่มีเสียงเสมอ (ตั้งที่ property ด้วย เพราะ React ไม่ใส่ attribute muted ให้)
    el.muted = true;
    el.defaultMuted = true;
    const toStart = () => {
      if (q.start != null) el.currentTime = q.start;
    };
    const finish = () => {
      el.pause();
      toStart();
      setStatus("ended");
    };
    const onTime = () => {
      if (q.end != null && el.currentTime >= q.end) finish();
    };
    const onPlaying = () => setStatus("playing");
    el.addEventListener("loadedmetadata", toStart);
    el.addEventListener("timeupdate", onTime);
    el.addEventListener("ended", finish);
    el.addEventListener("playing", onPlaying);
    return () => {
      el.removeEventListener("loadedmetadata", toStart);
      el.removeEventListener("timeupdate", onTime);
      el.removeEventListener("ended", finish);
      el.removeEventListener("playing", onPlaying);
      el.pause();
    };
  }, [q]);

  const toggle = () => {
    const el = ref.current;
    if (!el) return;
    if (status === "playing") {
      el.pause();
      setStatus("paused");
      return;
    }
    if (status === "ended") el.currentTime = q.start ?? 0;
    el.muted = true;
    el.play().catch(() => setStatus("paused"));
  };

  const playing = status === "playing";
  const label = playing
    ? "หยุดคลิป"
    : status === "ended"
      ? "ดูคลิปอีกครั้ง"
      : "เล่นคลิป";

  return (
    <div className="relative mx-auto w-full overflow-hidden rounded-[2px] bg-ink">
      <video
        ref={ref}
        src={q.media}
        muted
        playsInline
        preload="metadata"
        disablePictureInPicture
        onContextMenu={(e) => e.preventDefault()}
        className="mx-auto block max-h-[50vh] w-full"
      />
      <button
        type="button"
        onClick={toggle}
        aria-label={label}
        className={`absolute inset-0 grid cursor-pointer place-items-center transition-colors ${
          playing ? "bg-transparent" : "bg-ink/35 hover:bg-ink/25"
        }`}
      >
        {!playing && (
          <span className="grid size-16 place-items-center rounded-full bg-paper text-roof shadow-[0_4px_0_0_rgb(74_53_48/0.4)] sm:size-20">
            <PixelIcon name="next" className="ml-1 size-8 sm:size-10" />
          </span>
        )}
      </button>
    </div>
  );
}

/** ข้อฟังเสียง: ฟังได้กี่ครั้งต่อข้อต่อรอบ */
const MAX_LISTENS = 3;

/**
 * ข้อฟังเสียง: ไม่มีแถบควบคุม (ดาวน์โหลด / เลื่อน ไม่ได้)
 * ฟังได้ MAX_LISTENS ครั้งต่อข้อต่อรอบ เล่นช่วง start–end ถ้ากำหนดไว้
 */
function ListenLimited({ q }: { q: QuizQuestion }) {
  const ref = useRef<HTMLAudioElement>(null);
  const [used, setUsed] = useState(0);
  const [status, setStatus] = useState<"idle" | "loading" | "playing">("idle");
  const left = MAX_LISTENS - used;
  const canPlay = status === "idle" && left > 0;

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const finish = () => {
      el.pause();
      setStatus("idle");
    };
    const onTime = () => {
      if (q.end != null && el.currentTime >= q.end) finish();
    };
    const onPlaying = () => setStatus("playing");
    el.addEventListener("timeupdate", onTime);
    el.addEventListener("ended", finish);
    el.addEventListener("playing", onPlaying);
    return () => {
      el.removeEventListener("timeupdate", onTime);
      el.removeEventListener("ended", finish);
      el.removeEventListener("playing", onPlaying);
      el.pause();
    };
  }, [q]);

  const play = () => {
    const el = ref.current;
    if (!el || !canPlay) return;
    setStatus("loading");
    el.currentTime = q.start ?? 0;
    el.play().then(
      () => setUsed((n) => n + 1),
      () => setStatus("idle"), // เล่นไม่สำเร็จ ไม่นับครั้ง
    );
  };

  const label =
    status === "loading"
      ? "กำลังโหลดเสียง…"
      : status === "playing"
        ? "กำลังเล่น…"
        : left > 0
          ? `กดฟังเสียง (เหลือ ${left}/${MAX_LISTENS} ครั้ง)`
          : "ฟังครบแล้ว";

  return (
    <div className="flex flex-col items-center gap-3 rounded-[2px] bg-rug/40 px-4 py-5">
      <audio
        ref={ref}
        src={q.media}
        preload="auto"
        onContextMenu={(e) => e.preventDefault()}
      />
      <button
        type="button"
        onClick={play}
        disabled={!canPlay}
        aria-label={label}
        className={`grid size-16 place-items-center rounded-full text-roof transition-transform ${
          canPlay
            ? "cursor-pointer bg-paper hover:scale-105 active:scale-95"
            : "bg-paper/60"
        } ${left === 0 && status === "idle" ? "opacity-50" : ""}`}
      >
        <PixelIcon
          name={status === "idle" ? "next" : "music"}
          className={`size-8 ${status !== "idle" ? "animate-bob" : ""}`}
        />
      </button>
      <p className="text-sm font-semibold" aria-live="polite">
        {label}
      </p>
      <span aria-hidden="true" className="flex gap-1.5">
        {Array.from({ length: MAX_LISTENS }, (_, i) => (
          <span
            key={i}
            className={`size-2.5 ${i < left ? "bg-roof" : "bg-ink/20"}`}
          />
        ))}
      </span>
    </div>
  );
}

function Media({ q }: { q: QuizQuestion }) {
  if (!q.media || q.type === "text") return null;
  if (q.type === "image")
    return (
      <img
        src={q.media}
        alt="รูปประกอบคำถาม"
        className="mx-auto max-h-[50vh] w-auto rounded-[2px] object-contain [image-rendering:auto]"
      />
    );
  if (q.type === "audio") return <ListenLimited q={q} />;
  return <Clip q={q} />;
}

/** answer ในชุดคำถามนับจาก 1 → แปลงเป็นตำแหน่งในลิสต์ (นับจาก 0) */
const correctIndex = (q: QuizQuestion) => q.answer - 1;

function StartCard({ onStart }: { onStart: (count: number) => void }) {
  const total = quizQuestions.length;
  // จำนวนข้อแต่ละแบบ (ใช้คู่กับรายการที่คอมเมนต์ไว้ด้านล่าง)
  // const counts = (Object.keys(typeInfo) as QuizType[])
  //   .map((t) => ({ t, n: quizQuestions.filter((q) => q.type === t).length }))
  //   .filter((c) => c.n > 0);
  const sizes = quizRoundSizes.filter((n) => n < total);

  return (
    <div>
      <p className="my-3 text-sm font-bold text-ink/70 text-center">คำถามทั้งหมด {total} ข้อ</p>
      <p className="mt-1 text-sm text-ink/70">
        คำถามเป็นแบบสุ่มข้อ โดยคำถามจะแบ่งเป็น 4 ประเภท <br/>
        1. Text : อ่านคำถามแล้วเลือกคำตอบ<br/>
        2. Audio : กดฟังเสียงแล้วเลือกคำตอบ<br/>
        3. Image : ดูรูปภาพแล้วเลือกคำตอบ<br/>
        4. Video : ดูคลิปแล้วเลือกคำตอบ (Video จะเป็นแบบไม่มีเสียง)
      </p>
      <p className="mt-6 text-sm text-ink/70 text-center">ถ้าพร้อมแล้ว ก็กดเริ่มเกมเลย!!</p>
      {/* <ul className="mt-4 flex flex-wrap justify-center gap-2 text-sm">
        {counts.map(({ t, n }) => (
          <li
            key={t}
            className="inline-flex items-center gap-1.5 rounded-[2px] bg-wall-dark px-2 py-1"
          >
            <PixelIcon name={typeInfo[t].icon} className="size-3.5 text-roof" />
            {typeInfo[t].label} · {n}
          </li>
        ))}
      </ul> */}
      {/* <p className="text-lg font-bold sm:text-xl">พร้อมแล้วกดเริ่มเลย!</p> */}
      {total === 0 ? (
        <p className="mt-6 text-ink/70">ยังไม่มีคำถาม</p>
      ) : (
        <>
          <div className="mt-2 flex flex-wrap justify-center gap-3">
            {sizes.map((n) => (
              <PixelButton
                key={n}
                variant="secondary"
                onClick={() => onStart(n)}
              >
                {n} ข้อ
              </PixelButton>
            ))}
            <PixelButton onClick={() => onStart(total)}>
              <PixelIcon name="next" className="size-4" />{" "}
              {sizes.length ? `ทั้งหมด ${total} ข้อ` : "เริ่มเล่น"}
            </PixelButton>
          </div>
        </>
      )}
    </div>
  );
}

function PlayCard({
  list,
  onDone,
}: {
  list: QuizQuestion[];
  onDone: (answers: Answer[]) => void;
}) {
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Answer[]>([]);
  const q = list[index];
  const picked = answers[index]?.picked ?? null;
  const score = answers.filter((a) => a.picked === correctIndex(a.q)).length;
  const last = index === list.length - 1;

  const pick = (i: number) => {
    if (picked !== null) return;
    setAnswers((a) => [...a, { q, picked: i }]);
  };

  const next = () => {
    if (last) onDone(answers);
    else setIndex((i) => i + 1);
  };

  return (
    <div>
      <div className="flex items-center justify-between gap-3 text-sm font-semibold">
        <span>
          ข้อ {index + 1}/{list.length}
        </span>
        <span className="inline-flex items-center gap-1 text-roof">
          <PixelIcon name="star" className="size-3.5" /> {score} คะแนน
        </span>
      </div>
      <div aria-hidden="true" className="mt-2 h-2 bg-wall-dark">
        <div
          className="h-full bg-mint transition-[width]"
          style={{
            width: `${((index + (picked !== null ? 1 : 0)) / list.length) * 100}%`,
          }}
        />
      </div>

      {/* <p className="mt-5 inline-flex items-center gap-1.5 rounded-[2px] bg-wall-dark px-2 py-0.5 text-xs font-semibold">
        <PixelIcon name={typeInfo[q.type].icon} className="size-3 text-roof" />
        {typeInfo[q.type].label}
      </p> */}
      {/* key: เปลี่ยนข้อแล้วโหลดสื่อใหม่ หยุดคลิปเก่า */}
      <div key={index} className="mt-3">
        <Media q={q} />
      </div>
      <h2 className="mt-4 text-lg leading-snug font-bold sm:text-xl">
        {q.question}
      </h2>

      <ul className="mt-4 grid gap-3 sm:grid-cols-2">
        {q.choices.map((c, i) => {
          const isAnswer = i === correctIndex(q);
          const state =
            picked === null
              ? "idle"
              : isAnswer
                ? "correct"
                : i === picked
                  ? "wrong"
                  : "dim";
          const styles = {
            idle: "bg-paper hover:bg-white",
            correct: "bg-mint",
            wrong: "bg-blush",
            dim: "bg-paper opacity-50",
          }[state];
          return (
            <li key={i}>
              <button
                type="button"
                onClick={() => pick(i)}
                disabled={picked !== null}
                className={`px-frame-flat flex min-h-12 w-[calc(100%-8px)] items-center gap-3 px-3 py-2 text-left font-semibold transition-transform enabled:active:translate-y-0.5 disabled:cursor-default ${styles}`}
              >
                <span className="grid size-7 shrink-0 place-items-center bg-ink font-pixel text-[10px] text-paper">
                  {choiceKeys[i]}
                </span>
                <span className="flex-1">{c}</span>
                {state === "correct" && (
                  <PixelIcon
                    name="heart"
                    className="size-4 shrink-0 text-roof-dark"
                  />
                )}
                {state === "wrong" && (
                  <PixelIcon name="close" className="size-4 shrink-0" />
                )}
              </button>
            </li>
          );
        })}
      </ul>

      {picked !== null && (
        <div
          className="mt-5 flex flex-wrap items-center justify-between gap-3"
          aria-live="polite"
        >
          <p className="font-semibold">
            {picked === correctIndex(q) ? "ถูกต้อง! 🎉" : ``}
            {/* {q.explain && <span className="mt-1 block text-sm font-normal text-ink/75">{q.explain}</span>} */}
          </p>
          <PixelButton onClick={next} autoFocus>
            {last ? "ดูคะแนน" : "ข้อถัดไป"}{" "}
            <PixelIcon name="next" className="size-4" />
          </PixelButton>
        </div>
      )}
    </div>
  );
}

function EndCard({
  answers,
  onAgain,
}: {
  answers: Answer[];
  onAgain: () => void;
}) {
  const score = answers.filter((a) => a.picked === correctIndex(a.q)).length;
  const pct = answers.length ? score / answers.length : 0;
  const message =
    pct === 1
      ? "ไม่ได้มาแข่ง มาขิง"
      : pct >= 0.9
        ? "คะแนนเต็ม 100 อย่างน้อยต้องได้ 99 di wa"
        : pct >= 0.7
          ? "ความรักมีไม่จำกัด แต่ความจำอาจจะมีจำกัดนิดนึง"
          : pct >= 0.4
            ? "ความทรงจำอยู่ในใจ แต่คำตอบอยู่ที่ไหนไม่มีใครทราบ"
            : "ความรัก 4EVE เต็ม 100 แต่ความรู้ตอนนี้อาจจะเต็ม 10";
  return (
    <div className="text-center">
      <PixelIcon name="crown" className="mx-auto size-10 text-glow" />
      <p className="mt-3 font-pixel text-2xl sm:text-3xl">
        {score}/{answers.length}
      </p>
      <p className="mt-3 text-lg font-bold">{message}</p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <PixelButton onClick={onAgain}>เล่นอีกรอบ</PixelButton>
        <Link
          to="/room/game"
          className="px-frame-flat inline-flex min-h-11 items-center bg-paper px-4 font-semibold text-ink hover:bg-white"
        >
          กลับห้องเกม
        </Link>
      </div>
      
    </div>
  );
}

export default function QuizRoom() {
  const [phase, setPhase] = useState<Phase>({ kind: "start" });

  return (
    <RoomScene
      title="แฟนพันธุ์แท้ 4EVE"
      emblem="question"
      description="ไม่ว่าจะเป็นฟีฟหรือฟอร์อายก็สะกดคำว่า แพ้ ไม่เป็น <br/> เพราะงั้น! เพื่อฟีฟแพ้บ่อดั้ยยยย >ᴗ<"
      backTo="/room/game"
      hideHeader={phase.kind === "play"}
      floor={
        <div className="relative mx-auto flex max-w-3xl items-end justify-between">
          <Plant className="mb-2 origin-bottom scale-125" />
          <Plant className="mb-2 origin-bottom scale-125" />
        </div>
      }
    >
      <div className="px-frame mx-auto max-w-2xl bg-paper p-5 sm:p-7">
        {phase.kind === "start" && (
          <StartCard
            onStart={(n) =>
              setPhase({
                kind: "play",
                list: shuffle(quizQuestions).slice(0, n),
              })
            }
          />
        )}
        {phase.kind === "play" && (
          <PlayCard
            key={phase.list.map((q) => q.question).join("|")}
            list={phase.list}
            onDone={(answers) => setPhase({ kind: "end", answers })}
          />
        )}
        {phase.kind === "end" && (
          <EndCard
            answers={phase.answers}
            onAgain={() => setPhase({ kind: "start" })}
          />
        )}
      </div>
    </RoomScene>
  );
}
