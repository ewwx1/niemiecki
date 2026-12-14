export type Article = 'der' | 'die' | 'das'

export const ARTICLES: readonly Article[] = ['der', 'die', 'das']

export interface WordItem {
  id: string
  german: string
  article?: Article
  plural?: string
  polish: string
  exampleSentence?: string
  category: string
  /** Liczba błędów; rośnie przy złej odpowiedzi, maleje o 1 przy dobrej (min. 0). */
  errorCount: number
  /** Znacznik czasu (ms) ostatniej odpowiedzi na to słowo, `null` jeśli nigdy. */
  lastReviewed: number | null
}

export interface StoryStep {
  promptGerman: string
  promptPolishHint: string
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

/** Statystyka słowa trzymana osobno od talii, klucz: `${deckId}:${wordId}`. */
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

/** Zakres ćwiczeń wybrany na ekranie głównym. */
export type Scope =
  | { kind: 'all' }
  | { kind: 'mistakes' }
  | { kind: 'deck'; deckId: string }

/** Słowo z kontekstem talii, używane w grze. */
export interface PoolWord extends WordItem {
  deckId: string
  key: string
}
