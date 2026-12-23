import { useEffect, useMemo, useState } from 'react'
import { normalizeGerman } from '../lib/answer'
import type { ChapterDeck, PoolWord } from '../types'
import { plural } from '../lib/plural'
import { BackLink, GermanWord } from './ui'

/** Tryb nauki: przegląd słów z rodzajnikiem, liczbą mnogą, tłumaczeniem i przykładem. */
export function WordBrowser({
  words,
  decks,
  scopeLabel,
  onExit,
}: {
  words: PoolWord[]
  decks: ChapterDeck[]
  scopeLabel: string
  onExit: () => void
}) {
  const [query, setQuery] = useState('')

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onExit()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onExit])

  const deckTitle = useMemo(() => new Map(decks.map((d) => [d.id, `${d.order}. ${d.title}`])), [decks])
  const filtered = useMemo(() => {
    const q = normalizeGerman(query)
    if (!q) return words
    return words.filter((w) => normalizeGerman(`${w.article ?? ''} ${w.german} ${w.polish}`).includes(q))
  }, [words, query])

  return (
    <div className="mx-auto flex max-w-xl animate-enter flex-col gap-6">
      <div className="flex items-center justify-between gap-4">
        <BackLink onClick={onExit} label="Menu" />
        <span className="truncate text-sm text-ink-soft">{scopeLabel}</span>
      </div>
      <div className="flex flex-col gap-4 px-1">
        <div>
          <h1 className="text-[34px] leading-tight font-semibold tracking-[-0.02em]">Słowa</h1>
          <p className="mt-1 text-base text-ink-soft">
            Przeczytaj na głos każde słowo razem z rodzajnikiem: der (męski), die (żeński), das (nijaki)
          </p>
        </div>
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Szukaj po niemiecku lub po polsku"
          aria-label="Szukaj słowa"
          className="h-11 w-full rounded-control border border-line bg-paper px-4 text-sm outline-none placeholder:text-ink-soft focus:border-accent focus:ring-4 focus:ring-accent/15"
        />
      </div>
      {filtered.length === 0 ? (
        <p className="px-1 text-ink-soft">Brak słów w tym zakresie</p>
      ) : (
        <ul className="stagger divide-y divide-line overflow-hidden rounded-card bg-paper shadow-[0_1px_2px_rgb(0_0_0/0.04)]">
          {filtered.map((w) => (
            <li key={w.key} className="px-5 py-4">
              <div className="flex items-baseline justify-between gap-3">
                <GermanWord german={w.german} article={w.article} className="text-xl font-medium" />
                {w.errorCount > 0 && (
                  <span className="tnum shrink-0 text-sm font-medium text-accent" title="Liczba błędów">
                    {plural(w.errorCount, 'błąd', 'błędy', 'błędów')}
                  </span>
                )}
              </div>
              <div className="text-base">{w.polish}</div>
              {w.plural && <div className="text-sm text-ink-soft">l.mn.: {w.plural}</div>}
              {w.exampleSentence && <div className="mt-1 text-sm text-ink-soft">„{w.exampleSentence}”</div>}
              <div className="mt-1 text-sm text-ink-soft">
                {w.category} · {deckTitle.get(w.deckId)}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
