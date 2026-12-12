import { useState, type FormEvent } from 'react'
import { PixelButton } from '../../components/PixelButton'
import { ItemSticker } from '../../components/ItemSticker'
import { AUTHOR_MAX_LENGTH, NOTE_MAX_LENGTH, NOTE_STICKER_MAX } from '../../config/site'
import { members, type ItemName } from '../../data/members'
import type { NewNote } from '../../services'
import { NotePaper, papers } from './StickyNote'

/** สติกเกอร์ให้เลือก = กิมมิกของเมมเบอร์ทั้ง 7 คน (เรียงตามลำดับเมมเบอร์) */
const stickerChoices = members.map((m) => ({ item: m.item, label: m.itemLabel }))

type Props = { onSubmit: (input: NewNote) => Promise<void>; onDone: () => void }

const stepTitle = 'flex items-start gap-2 font-semibold'
const stepNo = 'grid size-6 shrink-0 place-items-center bg-ink font-pixel text-[10px] text-paper'

export function AddNoteForm({ onSubmit, onDone }: Props) {
  const [message, setMessage] = useState('')
  const [stickers, setStickers] = useState<ItemName[]>([])
  const [author, setAuthor] = useState('')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const trimmed = message.trim()
  const full = stickers.length >= NOTE_STICKER_MAX

  function toggleSticker(item: ItemName) {
    setStickers((s) => (s.includes(item) ? s.filter((x) => x !== item) : s.length >= NOTE_STICKER_MAX ? s : [...s, item]))
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (!trimmed) return
    setSaving(true)
    setError(null)
    try {
      await onSubmit({ message: trimmed, stickers, author: author.trim() })
      onDone()
    } catch {
      setError('แปะโน้ตไม่สำเร็จ ตรวจสอบอินเทอร์เน็ตแล้วลองอีกครั้ง')
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="grid gap-6 sm:grid-cols-[1fr_13rem] sm:gap-8">
      {/* ตัวอย่างโน้ต */}
      <div className="sm:order-2">
        <p className="mb-3 text-center text-sm font-semibold text-ink/60">ตัวอย่างโน้ต</p>
        <div className="mx-auto w-44 -rotate-2 shadow-[4px_6px_0_0_rgb(74_53_48/0.3)] sm:w-full">
          <NotePaper message={trimmed} stickers={stickers} author={author.trim()} color={papers[0]} />
        </div>
      </div>

      <div className="flex flex-col gap-6 sm:order-1">
        {/* 1 ข้อความ */}
        <div>
          <label htmlFor="note-message" className={stepTitle}>
            <span className={stepNo}>1</span> ข้อความของคุณ
          </label>
          <textarea
            id="note-message"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            maxLength={NOTE_MAX_LENGTH}
            rows={3}
            autoFocus
            required
            placeholder="เช่น ยินดีด้วยกับ 6 ปีนะ!"
            className="px-frame-flat mt-2 block w-full resize-none bg-white p-3 text-lg text-ink placeholder:text-ink/40 focus:outline-none"
          />
          <p className="mt-1.5 text-right text-sm text-ink/60" aria-live="polite">
            {message.length}/{NOTE_MAX_LENGTH}
          </p>
        </div>

        {/* 2 สติกเกอร์ */}
        <fieldset>
          <legend className={stepTitle}>
            <span className={stepNo}>2</span>
            <span>
              เลือกสติกเกอร์แปะมุมกระดาษ <span className="font-normal whitespace-nowrap text-ink/60">(ไม่บังคับ)</span>
            </span>
          </legend>
          <p className="mt-1 text-sm text-ink/60">
            เลือกได้สูงสุด {NOTE_STICKER_MAX} อัน
          </p>
          <div className="mt-3 grid grid-cols-4 gap-2 sm:grid-cols-7">
            {stickerChoices.map(({ item, label }) => {
              const index = stickers.indexOf(item)
              const picked = index >= 0
              const blocked = full && !picked
              return (
                <button
                  key={item}
                  type="button"
                  aria-pressed={picked}
                  aria-label={`${label}${picked ? ` (มุม${index === 0 ? 'ซ้ายบน' : 'ขวาล่าง'})` : ''}`}
                  disabled={blocked}
                  onClick={() => toggleSticker(item)}
                  className={`relative flex min-h-16 flex-col items-center justify-center gap-1 px-1 pt-2 pb-1 transition-transform ${
                    picked
                      ? 'px-frame-flat bg-butter [--frame:var(--color-roof)]'
                      : 'bg-white/70 hover:-translate-y-0.5 hover:bg-white disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:translate-y-0'
                  }`}
                >
                  {picked && (
                    <span className="absolute -top-2.5 left-1/2 -translate-x-1/2 bg-roof px-1.5 text-[10px] leading-4 font-bold whitespace-nowrap text-paper">
                      {index === 0 ? 'ซ้ายบน' : 'ขวาล่าง'}
                    </span>
                  )}
                  <ItemSticker item={item} className="size-9" />
                  <span className="line-clamp-1 text-[11px] leading-tight font-semibold text-ink/80">{label}</span>
                </button>
              )
            })}
          </div>
        </fieldset>

        {/* 3 ชื่อ */}
        <div>
          <label htmlFor="note-author" className={stepTitle}>
            <span className={stepNo}>3</span>
            <span>
              ชื่อของคุณ <span className="font-normal whitespace-nowrap text-ink/60">(ไม่บังคับ)</span>
            </span>
          </label>
          <input
            id="note-author"
            value={author}
            onChange={(e) => setAuthor(e.target.value)}
            maxLength={AUTHOR_MAX_LENGTH}
            autoComplete="nickname"
            placeholder="มายด์ โจ ออม แฮน ก้วย พั้นช์ อ๊ะอาย"
            className="px-frame-flat mt-2 block min-h-11 w-full bg-white px-3 text-base text-ink placeholder:text-ink/40 focus:outline-none"
          />
        </div>

        <div>
          {error && <p className="mb-2 text-sm font-semibold text-roof-dark">{error}</p>}
          <PixelButton type="submit" className="w-full" disabled={!trimmed || saving}>
            {saving ? 'กำลังแปะ…' : 'แปะโน้ต'}
          </PixelButton>
        </div>
      </div>
    </form>
  )
}
