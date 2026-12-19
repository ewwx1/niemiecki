import { useEffect, useMemo, useState } from 'react'
import { normalizeText } from '../lib/answer'
import type { ChapterDeck, PoolWord } from '../types'
import { plural } from '../lib/plural'
import { BackLink, TargetWord } from './ui'

/** Lernmodus: Wörter mit Geschlecht, Plural, Übersetzung und Beispiel. */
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
    const q = normalizeText(query)
    if (!q) return words
    return words.filter((w) => normalizeText(`${w.target} ${w.native} ${w.plural ?? ''}`).includes(q))
  }, [words, query])

  return (
    <div className="mx-auto flex max-w-xl animate-enter flex-col gap-6">
      <div className="flex items-center justify-between gap-4">
        <BackLink onClick={onExit} label="Menü" />
        <span className="truncate text-sm text-ink-soft">{scopeLabel}</span>
      </div>
      <div className="flex flex-col gap-4 px-1">
        <div>
          <h1 className="text-[34px] leading-tight font-semibold tracking-[-0.02em]">Wörter</h1>
          <p className="mt-1 text-[17px] text-ink-soft">
            Sprich jedes Wort laut aus. Das Geschlecht (m, f, n) hilft bei den Endungen: maskulin, feminin, neutral.
          </p>
        </div>
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Suche auf Deutsch oder Polnisch"
          aria-label="Wort suchen"
          className="h-11 w-full rounded-2xl border border-line bg-paper px-4 text-[15px] outline-none placeholder:text-ink-faint focus:border-ink/40"
        />
      </div>
      {filtered.length === 0 ? (
        <p className="px-1 text-ink-soft">Keine Wörter in diesem Bereich.</p>
      ) : (
        <ul className="stagger divide-y divide-line overflow-hidden rounded-3xl bg-paper shadow-[0_1px_2px_rgb(0_0_0/0.04)]">
          {filtered.map((w) => (
            <li key={w.key} className="px-5 py-4">
              <div className="flex items-baseline justify-between gap-3">
                <TargetWord target={w.target} gender={w.gender} className="text-[19px] font-semibold" />
                {w.errorCount > 0 && (
                  <span className="tnum shrink-0 text-sm font-semibold text-accent" title="Anzahl Fehler">
                    {plural(w.errorCount, 'Fehler', 'Fehler')}
                  </span>
                )}
              </div>
              <div className="text-[17px]">{w.native}</div>
              {w.plural && <div className="text-[15px] text-ink-soft">Plural: {w.plural}</div>}
              {w.exampleSentence && <div className="mt-1 text-[15px] text-ink-soft">„{w.exampleSentence}”</div>}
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
