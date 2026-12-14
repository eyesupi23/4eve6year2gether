import { useEffect, useState, type FormEvent } from "react";
import { Modal } from "./Modal";
import { PixelButton } from "./PixelButton";
import { SpeechBubble } from "./SpeechBubble";
import { PixelIcon } from "./PixelIcon";
import { QUOTE_MAX_LENGTH } from "../config/site";
import type { Member } from "../data/members";
import type { QuoteCodeStatus } from "../services";
import { QuoteCodeError } from "../hooks/useMemberQuotes";

type Props = {
  member: Member | null;
  current: string;
  onClose: () => void;
  onVerify: (code: string) => Promise<QuoteCodeStatus>;
  onSave: (memberId: string, message: string, code: string) => Promise<void>;
};

const codeMessages: Record<Exclude<QuoteCodeStatus, "ok">, string> = {
  wrong_code: "รหัสไม่ถูกต้อง",
  too_many: "กรอกผิดหลายครั้งเกินไป รอสักพักแล้วลองใหม่นะ",
  not_set: "ยังไม่ได้ตั้งรหัส แก้ข้อความไม่ได้ตอนนี้",
};

/**
 * แตะตัวละคร → กรอกรหัส → เขียน / แก้ คำพูดใน bubble ของคนนั้น (ไม่มีปุ่มลบ ลบเองที่ database)
 * รหัสถูกตรวจที่ฐานข้อมูลทั้งตอนกรอกและตอนบันทึก (หน้านี้แค่ซ่อนฟอร์มไว้ก่อน)
 */
export function QuoteEditor({ member, current, onClose, onVerify, onSave }: Props) {
  const [text, setText] = useState(current);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  /** รหัสที่ผ่านแล้ว ใช้ได้เฉพาะตอนเปิดโมดอลครั้งนี้ (null = ยังต้องกรอกรหัส) */
  const [code, setCode] = useState<string | null>(null);
  const [codeInput, setCodeInput] = useState("");
  /** ปุ่มตา: แสดงรหัสที่กำลังกรอก */
  const [showCode, setShowCode] = useState(false);

  useEffect(() => {
    setText(current);
    setError(null);
    setCodeInput("");
    setShowCode(false);
    setCode(null); // เปิดโมดอลใหม่ / เปลี่ยนเมมเบอร์ = ต้องกรอกรหัสใหม่ทุกครั้ง
  }, [member, current]);

  async function verify(e: FormEvent) {
    e.preventDefault();
    const input = codeInput.trim();
    if (!input) return;
    setSaving(true);
    setError(null);
    try {
      const status = await onVerify(input);
      if (status === "ok") {
        setCode(input);
      } else {
        setError(codeMessages[status]);
      }
    } catch {
      setError("ตรวจรหัสไม่สำเร็จ ลองอีกครั้งนะ");
    } finally {
      setSaving(false);
    }
  }

  async function submit(message: string) {
    if (!member || !code) return;
    setSaving(true);
    setError(null);
    try {
      await onSave(member.id, message, code);
      onClose();
    } catch (err) {
      if (err instanceof QuoteCodeError) {
        // รหัสเปลี่ยน / ไม่ผ่านแล้ว → กลับไปหน้ากรอกรหัส
        setCode(null);
        setError(codeMessages[err.status]);
      } else {
        setError("บันทึกไม่สำเร็จ ลองอีกครั้งนะ");
      }
    } finally {
      setSaving(false);
    }
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    void submit(text);
  }

  const trimmed = text.trim();
  return (
    <Modal
      open={member !== null}
      onClose={onClose}
      title={member ? `${member.name}` : ""}
    >
      {code === null ? (
        <form onSubmit={verify} className="flex flex-col gap-4">
          <label htmlFor="quote-code" className="font-semibold">
            Password 🔐
          </label>
          <div className="relative">
            <input
              id="quote-code"
              type={showCode ? "text" : "password"}
              value={codeInput}
              onChange={(e) => setCodeInput(e.target.value)}
              autoComplete="off"
              autoCapitalize="off"
              spellCheck={false}
              autoFocus
              className="px-frame-flat block min-h-11 w-full bg-white pl-3 pr-12 text-base text-ink placeholder:text-ink/40 focus:outline-none"
              placeholder="กรุณากรอกรหัส"
            />
            <button
              type="button"
              onClick={() => setShowCode((v) => !v)}
              aria-label={showCode ? "ซ่อนรหัส" : "แสดงรหัส"}
              aria-pressed={showCode}
              className="absolute inset-y-0 right-0 grid w-11 place-items-center text-ink/60 hover:text-ink"
            >
              <PixelIcon name={showCode ? "eyeOff" : "eye"} className="size-5" />
            </button>
          </div>
          {error && (
            <p className="text-sm font-semibold text-roof-dark">{error}</p>
          )}
          <div className="flex justify-end">
            <PixelButton type="submit" disabled={saving || !codeInput.trim()}>
              {saving ? "กำลังตรวจ…" : "ยืนยัน"}
            </PixelButton>
          </div>
        </form>
      ) : (
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        {/* ตัวอย่าง */}
        <div className="relative mx-auto mt-14 h-2 w-2">
          {trimmed ? <SpeechBubble text={trimmed} /> : null}
        </div>
        <label htmlFor="quote-text" className="font-semibold">
          ˙ᵕ˙ อยากบอกอะไรฟอร์อายมั้ย ᢉ𐭩
        </label>
        <input
          id="quote-text"
          value={text}
          maxLength={QUOTE_MAX_LENGTH}
          onChange={(e) => setText(e.target.value)}
          autoComplete="off"
          className="px-frame-flat block min-h-11 w-full bg-white px-3 text-base text-ink placeholder:text-ink/40 focus:outline-none"
          placeholder="เช่น ขอบคุณที่อยู่ด้วยกันนะ"
        />
        <div className="flex justify-between">
          <p className="-mt-2 text-left text-xs text-ink/60">
            (รบกวนเว้นพื้นที่ตรงนี้เผื่อฟีฟผ่านมาเห็นแล้วอยากเติมเองนะคับ ♥︎)
          </p>
          <p className="-mt-2 text-right text-xs text-ink/60">
            {text.length}/{QUOTE_MAX_LENGTH}
          </p>
        </div>
        {error && (
          <p className="text-sm font-semibold text-roof-dark">{error}</p>
        )}
        <div className="flex justify-end">
          <PixelButton
            type="submit"
            disabled={saving || !trimmed || trimmed === current}
          >
            {saving ? "กำลังบันทึก…" : "บันทึก"}
          </PixelButton>
        </div>
      </form>
      )}
    </Modal>
  );
}
