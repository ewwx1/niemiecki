import { useEffect, useMemo, useState } from 'react'
import { normalizeGerman } from '../lib/answer'
import type { ChapterDeck, PoolWord } from '../types'
import { GermanWord, Kbd } from './ui'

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
    <div className="mx-auto flex max-w-3xl flex-col gap-5 animate-fade-in">
      <div className="flex items-center justify-between">
        <button onClick={onExit} className="text-sm text-zinc-400 hover:text-zinc-200">
          ← Menu <Kbd>Esc</Kbd>
        </button>
        <span className="text-xs text-zinc-500">{scopeLabel}</span>
      </div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-2xl font-semibold">Przeglądaj słowa</h2>
          <p className="text-sm text-zinc-400">
            Przeczytaj na głos każde słowo z rodzajnikiem, zanim zagrasz.{' '}
            <span className="text-sky-300">der</span> = męski, <span className="text-rose-300">die</span> = żeński,{' '}
            <span className="text-emerald-300">das</span> = nijaki.
          </p>
        </div>
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Szukaj…"
          className="rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm outline-none focus:border-amber-400"
        />
      </div>
      {filtered.length === 0 ? (
        <p className="text-zinc-500">Brak słów w tym zakresie.</p>
      ) : (
        <ul className="grid gap-2 sm:grid-cols-2">
          {filtered.map((w) => (
            <li key={w.key} className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-4">
              <div className="flex items-start justify-between gap-2">
                <GermanWord german={w.german} article={w.article} className="text-lg font-semibold" />
                {w.errorCount > 0 && (
                  <span className="rounded-md bg-rose-500/15 px-1.5 py-0.5 text-xs text-rose-300" title="Liczba błędów">
                    ✗ {w.errorCount}
                  </span>
                )}
              </div>
              <div className="text-zinc-300">{w.polish}</div>
              {w.plural && <div className="text-sm text-zinc-500">l.mn.: {w.plural}</div>}
              {w.exampleSentence && <div className="mt-1 text-sm italic text-zinc-400">„{w.exampleSentence}”</div>}
              <div className="mt-2 text-xs text-zinc-600">
                {w.category} · {deckTitle.get(w.deckId)}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
