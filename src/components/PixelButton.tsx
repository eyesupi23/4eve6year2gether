import type { ButtonHTMLAttributes } from 'react'

type Variant = 'primary' | 'secondary' | 'ghost'

const variants: Record<Variant, string> = {
  primary: 'bg-mint text-ink hover:bg-[#bdd0b2] active:translate-y-1',
  secondary: 'bg-paper text-ink hover:bg-white active:translate-y-1',
  ghost: 'bg-transparent text-paper hover:bg-white/10 [--frame:var(--color-paper)]',
}

type Props = ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant }

export function PixelButton({ variant = 'primary', className = '', ...rest }: Props) {
  return (
    <button
      type="button"
      className={`px-frame-flat inline-flex min-h-11 items-center justify-center gap-2 px-4 py-2 font-body text-base font-semibold transition-transform disabled:cursor-not-allowed disabled:opacity-50 ${variants[variant]} ${className}`}
      {...rest}
    />
  )
}
