type Align = 'left' | 'center' | 'right'

const boxAlign: Record<Align, string> = {
  left: 'left-0',
  center: 'left-1/2 -translate-x-1/2',
  right: 'right-0',
}
const tailAlign: Record<Align, string> = {
  left: 'left-4',
  center: 'left-1/2 -translate-x-1/2',
  right: 'right-4',
}

/**
 * กล่องคำพูดพิกเซลลอยเหนือหัวตัวละคร (วางไว้ในกล่อง relative ของตัวละคร)
 * align = ฝั่งที่ยึดกล่องไว้ ใช้ left/right กับตัวที่อยู่ริมฉาก กล่องจะได้ไม่ล้นจอ
 */
export function SpeechBubble({ text, align = 'center' }: { text: string; align?: Align }) {
  return (
    <span
      role="status"
      className={`pointer-events-none absolute bottom-[calc(100%+0.5rem)] z-10 w-max max-w-[8.5rem] sm:max-w-[11rem] ${boxAlign[align]}`}
    >
      <span className="block origin-bottom animate-pop border-2 border-ink bg-paper px-2 py-1 text-center text-[11px] leading-snug font-semibold text-ink shadow-[2px_2px_0_0_rgb(74_53_48/0.3)] sm:border-[3px] sm:text-sm">
        {text}
      </span>
      {/* หางกล่องแบบขั้นบันไดพิกเซล */}
      <span aria-hidden="true" className={`absolute top-full flex flex-col items-center ${tailAlign[align]}`}>
        <span className="-mt-0.5 h-2 w-4 border-x-2 border-ink bg-paper sm:border-x-[3px]" />
        <span className="h-1.5 w-2 bg-ink" />
      </span>
    </span>
  )
}
