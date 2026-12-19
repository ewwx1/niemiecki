/** Grammatisches Geschlecht des polnischen Substantivs: m = maskulin, f = feminin, n = neutral. */
export type Gender = 'm' | 'f' | 'n'

export const GENDERS: readonly Gender[] = ['m', 'f', 'n']

export interface WordItem {
  id: string
  /** Wort in der Lernsprache (Polnisch, ohne Sonderzeichen). */
  target: string
  gender?: Gender
  plural?: string
  /** Übersetzung in der Muttersprache (Deutsch). */
  native: string
  exampleSentence?: string
  category: string
  /** Fehlerzähler: steigt bei falscher Antwort, sinkt bei richtiger um 1 (min. 0). */
  errorCount: number
  /** Zeitstempel (ms) der letzten Antwort, `null` wenn nie. */
  lastReviewed: number | null
}

export interface StoryStep {
  promptTarget: string
  promptNativeHint: string
  options: string[]
  correctOption: string
  explanation: string
}

export interface StoryScene {
  id: string
  title: string
  settingDescription: string
  steps: StoryStep[]
}

export interface ChapterDeck {
  id: string
  order: number
  levelHint?: string
  title: string
  words: WordItem[]
  scenes: StoryScene[]
}

/** Wortstatistik, getrennt vom Deck gespeichert, Schlüssel: `${deckId}:${wordId}`. */
export interface WordStat {
  errorCount: number
  lastReviewed: number | null
}

export interface HighScore {
  score: number
  bestStreak: number
  correct: number
  scope: string
  date: number
}

/** Übungsbereich, der auf dem Startbildschirm gewählt wurde. */
export type Scope =
  | { kind: 'all' }
  | { kind: 'mistakes' }
  | { kind: 'deck'; deckId: string }

/** Wort mit Deck-Kontext, im Spiel verwendet. */
export interface PoolWord extends WordItem {
  deckId: string
  key: string
}
