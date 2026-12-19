import type { ChapterDeck, PoolWord, Scope, StoryScene, WordStat } from '../types'
import { statKey } from './storage'

/** Führt eingebaute Decks mit eigenen zusammen (ein eigenes Deck mit gleicher id überschreibt das eingebaute). */
export function mergeDecks(builtin: ChapterDeck[], custom: Record<string, ChapterDeck>): ChapterDeck[] {
  const byId = new Map<string, ChapterDeck>()
  for (const d of builtin) byId.set(d.id, d)
  for (const d of Object.values(custom)) byId.set(d.id, d)
  return [...byId.values()].sort((a, b) => a.order - b.order || a.title.localeCompare(b.title, 'de'))
}

/** Alle Wörter, mit den Statistiken aus localStorage über den Deckdaten. */
export function allPoolWords(decks: ChapterDeck[], stats: Record<string, WordStat>): PoolWord[] {
  return decks.flatMap((d) =>
    d.words.map((word) => {
      const key = statKey(d.id, word.id)
      const s = stats[key]
      return {
        ...word,
        deckId: d.id,
        key,
        errorCount: s?.errorCount ?? word.errorCount ?? 0,
        lastReviewed: s?.lastReviewed ?? word.lastReviewed ?? null,
      }
    }),
  )
}

export function wordsForScope(scope: Scope, all: PoolWord[]): PoolWord[] {
  switch (scope.kind) {
    case 'all':
      return all
    case 'mistakes':
      return all.filter((x) => x.errorCount > 0).sort((a, b) => b.errorCount - a.errorCount)
    case 'deck':
      return all.filter((x) => x.deckId === scope.deckId)
  }
}

export function scenesForScope(scope: Scope, decks: ChapterDeck[]): { deck: ChapterDeck; scene: StoryScene }[] {
  const source = scope.kind === 'deck' ? decks.filter((d) => d.id === scope.deckId) : decks
  return source.flatMap((deck) => deck.scenes.map((scene) => ({ deck, scene })))
}

export function scopeLabel(scope: Scope, decks: ChapterDeck[]): string {
  if (scope.kind === 'all') return 'Alle Kapitel'
  if (scope.kind === 'mistakes') return 'Schwierige Wörter'
  const d = decks.find((x) => x.id === scope.deckId)
  return d ? `${d.order}. ${d.title}` : 'Kapitel'
}

/** Gelerntes Wort: wurde schon geübt und hat keine offenen Fehler. */
export const isMastered = (w: PoolWord) => w.lastReviewed !== null && w.errorCount === 0

export function masteryRatio(words: PoolWord[]): { mastered: number; total: number; ratio: number } {
  const mastered = words.filter(isMastered).length
  return { mastered, total: words.length, ratio: words.length ? mastered / words.length : 0 }
}
