import { useEffect, useState, type FormEvent } from "react";
import { Modal } from "./Modal";
import { PixelButton } from "./PixelButton";
import { SpeechBubble } from "./SpeechBubble";
import { QUOTE_MAX_LENGTH } from "../config/site";
import type { Member } from "../data/members";

type Props = {
  member: Member | null;
  current: string;
  onClose: () => void;
  onSave: (memberId: string, message: string) => Promise<void>;
};

/** แตะตัวละคร → เขียน / แก้ คำพูดใน bubble ของคนนั้น (ไม่มีปุ่มลบ ลบเองที่ database) */
export function QuoteEditor({ member, current, onClose, onSave }: Props) {
  const [text, setText] = useState(current);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setText(current);
    setError(null);
  }, [member, current]);

  async function submit(message: string) {
    if (!member) return;
    setSaving(true);
    setError(null);
    try {
      await onSave(member.id, message);
      onClose();
    } catch {
      setError("บันทึกไม่สำเร็จ ลองอีกครั้งนะ");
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
    </Modal>
  );
}
