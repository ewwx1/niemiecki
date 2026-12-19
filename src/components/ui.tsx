import type { ButtonHTMLAttributes, ReactNode } from 'react'
import type { Gender } from '../types'

export const GENDER_LABEL: Record<Gender, string> = { m: 'maskulin', f: 'feminin', n: 'neutral' }

/** Kurzform neben dem Wort, z. B. „m“ oder „f“. */
export const GENDER_SHORT: Record<Gender, string> = { m: 'm', f: 'f', n: 'n' }

/**
 * Geschlecht als Etykieta (nicht als Farbe), nie kolorem: paleta ma tylko 2 kolory + akcent,
 * a kolor jest zarezerwowany dla oceny odpowiedzi.
 */
export function GenderBadge({ gender }: { gender: Gender }) {
  return (
    <span
      title={`Geschlecht: ${GENDER_LABEL[gender]}`}
      className="font-normal text-ink-soft"
    >
      {GENDER_SHORT[gender]}
    </span>
  )
}

/** Substantiv als „stol (m)“: Wort + Geschlechts-Etykieta. */
export function TargetWord({ target, gender, className = '' }: { target: string; gender?: Gender; className?: string }) {
  return (
    <span className={`inline-flex items-baseline gap-2 ${className}`}>
      <span>{target}</span>
      {gender && <GenderBadge gender={gender} />}
    </span>
  )
}

export function Kbd({ children }: { children: ReactNode }) {
  return (
    <kbd className="inline-flex min-w-5 items-center justify-center rounded-md border border-line bg-paper px-1.5 font-sans text-[11px] font-medium leading-5 text-ink-soft">
      {children}
    </kbd>
  )
}

type Variant = 'primary' | 'secondary' | 'quiet'
const VARIANTS: Record<Variant, string> = {
  primary: 'bg-accent text-white hover:brightness-110 font-semibold',
  secondary: 'bg-paper text-ink border border-line hover:border-ink/25 font-medium',
  quiet: 'text-ink-soft hover:text-ink font-medium',
}

export function Button({
  variant = 'secondary',
  className = '',
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant }) {
  return (
    <button
      type="button"
      className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-5 text-[15px] transition-[transform,filter,border-color,color] duration-150 active:scale-[0.97] disabled:pointer-events-none disabled:opacity-35 ${VARIANTS[variant]} ${className}`}
      {...rest}
    />
  )
}

/** Cienki pasek czasu; w ostatnich 20% przechodzi w akcent. */
export function TimerBar({ remainingMs, totalMs }: { remainingMs: number; totalMs: number }) {
  const ratio = Math.max(0, Math.min(1, remainingMs / totalMs))
  const seconds = Math.ceil(remainingMs / 1000)
  const urgent = ratio <= 0.2
  return (
    <div className="flex items-center gap-3" role="timer" aria-label={`Noch ${seconds} Sekunden`}>
      <div className="h-1 flex-1 overflow-hidden rounded-full bg-line">
        <div
          className={`h-full origin-left rounded-full transition-[transform,background-color] duration-100 ease-linear ${urgent ? 'bg-accent' : 'bg-ink'}`}
          style={{ transform: `scaleX(${ratio})` }}
        />
      </div>
      <span className={`tnum w-9 text-right text-sm font-semibold ${urgent ? 'text-accent' : 'text-ink'}`}>{seconds}s</span>
    </div>
  )
}

export function Heart({ filled }: { filled: boolean }) {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden>
      <path
        d="M12 20.5s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.6a4.3 4.3 0 0 1 7.5 2.7c0 5.6-7.5 10.2-7.5 10.2Z"
        className={`transition-all duration-300 ${filled ? 'fill-ink stroke-ink' : 'fill-transparent stroke-ink/25'}`}
        strokeWidth="1.6"
      />
    </svg>
  )
}

export function Lives({ lives, max }: { lives: number; max: number }) {
  return (
    <div className="flex gap-1" aria-label={`Leben: ${lives} von ${max}`}>
      {Array.from({ length: max }, (_, i) => (
        <Heart key={i} filled={i < lives} />
      ))}
    </div>
  )
}

export function Panel({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`rounded-3xl bg-paper p-6 shadow-[0_1px_2px_rgb(0_0_0/0.04)] ${className}`}>{children}</div>
}

/** Przełącznik w stylu iOS, cel dotykowy 44 px. */
export function Switch({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className="inline-flex min-h-11 items-center gap-3 text-[15px] font-medium text-ink"
    >
      {label}
      <span className={`relative h-[26px] w-[44px] rounded-full transition-colors duration-200 ${checked ? 'bg-accent' : 'bg-ink/15'}`}>
        <span
          className={`absolute top-[3px] left-[3px] h-5 w-5 rounded-full bg-white shadow-sm transition-transform duration-200 ease-[var(--ease-spring)] ${checked ? 'translate-x-[18px]' : ''}`}
        />
      </span>
    </button>
  )
}

export function BackLink({ onClick, label }: { onClick: () => void; label: string }) {
  return (
    <button
      onClick={onClick}
      className="-ml-2 inline-flex min-h-11 items-center gap-1 rounded-full px-2 text-[15px] font-medium text-ink-soft transition-colors hover:text-ink"
    >
      <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden>
        <path d="M14.5 5.5 8 12l6.5 6.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      {label}
    </button>
  )
}

export function Chevron() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0 text-ink-faint" aria-hidden>
      <path d="m9.5 5.5 6.5 6.5-6.5 6.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export function CheckIcon({ className = 'h-5 w-5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden>
      <path d="m5 12.5 4.5 4.5L19 7.5" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export function CrossIcon({ className = 'h-5 w-5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden>
      <path d="M6.5 6.5l11 11m0-11-11 11" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
    </svg>
  )
}

/** Mała etykieta sekcji. Jeden styl w całej aplikacji. */
export function Eyebrow({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`text-[13px] font-semibold text-ink-soft ${className}`}>{children}</div>
}

/** Pasek postępu opanowania rozdziału. */
export function Progress({ value, className = '' }: { value: number; className?: string }) {
  return (
    <div className={`h-1 overflow-hidden rounded-full bg-line ${className}`}>
      <div
        className="h-full origin-left rounded-full bg-ink transition-transform duration-700 ease-[var(--ease-out)]"
        style={{ transform: `scaleX(${Math.max(0, Math.min(1, value))})` }}
      />
    </div>
  )
}
