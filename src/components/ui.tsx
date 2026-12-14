import type { ButtonHTMLAttributes, ReactNode } from 'react'
import type { Article } from '../types'

export const ARTICLE_STYLE: Record<Article, { badge: string; button: string; text: string }> = {
  der: {
    badge: 'bg-sky-500/15 text-sky-300 ring-sky-400/40',
    button: 'border-sky-400/50 hover:bg-sky-500/15 text-sky-200',
    text: 'text-sky-300',
  },
  die: {
    badge: 'bg-rose-500/15 text-rose-300 ring-rose-400/40',
    button: 'border-rose-400/50 hover:bg-rose-500/15 text-rose-200',
    text: 'text-rose-300',
  },
  das: {
    badge: 'bg-emerald-500/15 text-emerald-300 ring-emerald-400/40',
    button: 'border-emerald-400/50 hover:bg-emerald-500/15 text-emerald-200',
    text: 'text-emerald-300',
  },
}

export function ArticleBadge({ article }: { article: Article }) {
  return (
    <span
      className={`inline-flex items-center rounded-md px-1.5 py-0.5 font-mono text-[0.8em] font-semibold ring-1 ${ARTICLE_STYLE[article].badge}`}
    >
      {article}
    </span>
  )
}

/** Rzeczownik w czytelnym formacie: kolorowy rodzajnik + słowo, np. „der Tisch”. */
export function GermanWord({ german, article, className = '' }: { german: string; article?: Article; className?: string }) {
  return (
    <span className={`inline-flex items-baseline gap-2 ${className}`}>
      {article && <ArticleBadge article={article} />}
      <span>{german}</span>
    </span>
  )
}

export function Kbd({ children }: { children: ReactNode }) {
  return (
    <kbd className="rounded border border-zinc-600 bg-zinc-800 px-1.5 py-0.5 font-mono text-xs text-zinc-300">
      {children}
    </kbd>
  )
}

type Variant = 'primary' | 'ghost' | 'danger'
const VARIANTS: Record<Variant, string> = {
  primary: 'bg-amber-400 text-zinc-950 hover:bg-amber-300 font-semibold',
  ghost: 'border border-zinc-700 text-zinc-200 hover:border-zinc-500 hover:bg-zinc-800/60',
  danger: 'border border-rose-500/50 text-rose-300 hover:bg-rose-500/10',
}

export function Button({
  variant = 'ghost',
  className = '',
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant }) {
  return (
    <button
      type="button"
      className={`rounded-lg px-4 py-2 text-sm transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300 disabled:cursor-not-allowed disabled:opacity-40 ${VARIANTS[variant]} ${className}`}
      {...rest}
    />
  )
}

/** Pasek odliczania; przy końcu czasu zmienia kolor na ostrzegawczy. */
export function TimerBar({ remainingMs, totalMs }: { remainingMs: number; totalMs: number }) {
  const ratio = Math.max(0, Math.min(1, remainingMs / totalMs))
  const seconds = Math.ceil(remainingMs / 1000)
  const color = ratio > 0.5 ? 'bg-emerald-400' : ratio > 0.2 ? 'bg-amber-400' : 'bg-rose-500'
  return (
    <div className="flex items-center gap-3" role="timer" aria-label={`Pozostało ${seconds} s`}>
      <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-zinc-800">
        <div
          className={`h-full rounded-full transition-[width,background-color] duration-100 ease-linear ${color}`}
          style={{ width: `${ratio * 100}%` }}
        />
      </div>
      <span className={`w-10 text-right font-mono text-sm tabular-nums ${ratio <= 0.2 ? 'text-rose-400' : 'text-zinc-300'}`}>
        {seconds}s
      </span>
    </div>
  )
}

export function Lives({ lives, max }: { lives: number; max: number }) {
  return (
    <div className="flex gap-1 text-xl" aria-label={`Życia: ${lives} z ${max}`}>
      {Array.from({ length: max }, (_, i) => (
        <span
          key={i}
          className={`transition-all duration-300 ${i < lives ? 'scale-100 text-rose-500' : 'scale-75 text-zinc-700'}`}
        >
          ♥
        </span>
      ))}
    </div>
  )
}

export function Panel({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`rounded-2xl border border-zinc-800 bg-zinc-900/60 p-5 ${className}`}>{children}</div>
}
