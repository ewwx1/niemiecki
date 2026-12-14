import { useCallback, useMemo, useState } from 'react'
import { BUILTIN_DECKS } from '../data/chapters'
import { allPoolWords, mergeDecks } from '../lib/pool'
import { storage, statKey, type Settings } from '../lib/storage'
import type { ChapterDeck, HighScore, WordStat } from '../types'

export const MAX_HIGH_SCORES = 5

/** Stan aplikacji z zapisem do localStorage przy każdej zmianie. */
export function useAppStore() {
  const [customDecks, setCustomDecks] = useState(storage.loadCustomDecks)
  const [stats, setStats] = useState(storage.loadWordStats)
  const [highScores, setHighScores] = useState(storage.loadHighScores)
  const [settings, setSettings] = useState(storage.loadSettings)

  const decks = useMemo(() => mergeDecks(BUILTIN_DECKS, customDecks), [customDecks])
  const allWords = useMemo(() => allPoolWords(decks, stats), [decks, stats])

  /** Zła odpowiedź: errorCount + 1. Dobra: errorCount − 1 (min. 0), żeby słowo mogło opuścić „Trudne słowa”. */
  const recordAnswer = useCallback((key: string, correct: boolean) => {
    setStats((prev) => {
      const cur = prev[key] ?? { errorCount: 0, lastReviewed: null }
      const next: Record<string, WordStat> = {
        ...prev,
        [key]: {
          errorCount: correct ? Math.max(0, cur.errorCount - 1) : cur.errorCount + 1,
          lastReviewed: Date.now(),
        },
      }
      storage.saveWordStats(next)
      return next
    })
  }, [])

  /** Zwraca pozycję wyniku w top 5 (0–4) albo -1, jeśli się nie zmieścił. */
  const addHighScore = useCallback((entry: HighScore): number => {
    const list = [...storage.loadHighScores(), entry].sort((a, b) => b.score - a.score || a.date - b.date)
    const top = list.slice(0, MAX_HIGH_SCORES)
    storage.saveHighScores(top)
    setHighScores(top)
    return top.indexOf(entry)
  }, [])

  const importDecks = useCallback((incoming: ChapterDeck[]) => {
    setCustomDecks((prev) => {
      const next = { ...prev }
      for (const d of incoming) next[d.id] = d
      storage.saveCustomDecks(next)
      return next
    })
    // Statystyki z importowanego JSON nadpisują lokalne dla słów z tego zestawu.
    setStats((prev) => {
      const next = { ...prev }
      for (const d of incoming) {
        for (const key of Object.keys(next)) if (key.startsWith(`${d.id}:`)) delete next[key]
        for (const word of d.words) {
          if (word.errorCount > 0 || word.lastReviewed !== null) {
            next[statKey(d.id, word.id)] = { errorCount: word.errorCount, lastReviewed: word.lastReviewed }
          }
        }
      }
      storage.saveWordStats(next)
      return next
    })
  }, [])

  const removeCustomDeck = useCallback((id: string) => {
    setCustomDecks((prev) => {
      const next = { ...prev }
      delete next[id]
      storage.saveCustomDecks(next)
      return next
    })
  }, [])

  const updateSettings = useCallback((patch: Partial<Settings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...patch }
      storage.saveSettings(next)
      return next
    })
  }, [])

  const resetProgress = useCallback(() => {
    storage.saveWordStats({})
    storage.saveHighScores([])
    setStats({})
    setHighScores([])
  }, [])

  /** Talia z aktualnymi statystykami, gotowa do eksportu. */
  const exportDeck = useCallback(
    (id: string): ChapterDeck | undefined => {
      const d = decks.find((x) => x.id === id)
      if (!d) return undefined
      const byKey = new Map(allWords.filter((x) => x.deckId === id).map((x) => [x.id, x]))
      return {
        ...d,
        words: d.words.map((word) => {
          const s = byKey.get(word.id)
          return { ...word, errorCount: s?.errorCount ?? 0, lastReviewed: s?.lastReviewed ?? null }
        }),
      }
    },
    [decks, allWords],
  )

  return {
    decks,
    customDeckIds: new Set(Object.keys(customDecks)),
    builtinDeckIds: new Set(BUILTIN_DECKS.map((d) => d.id)),
    allWords,
    highScores,
    settings,
    recordAnswer,
    addHighScore,
    importDecks,
    removeCustomDeck,
    updateSettings,
    resetProgress,
    exportDeck,
  }
}

export type AppStore = ReturnType<typeof useAppStore>
