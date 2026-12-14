import type { ChapterDeck, HighScore, WordStat } from '../types'

const PREFIX = 'niemiecki.v1.'

export const KEYS = {
  customDecks: `${PREFIX}customDecks`,
  wordStats: `${PREFIX}wordStats`,
  highScores: `${PREFIX}highScores`,
  settings: `${PREFIX}settings`,
} as const

export interface Settings {
  showHints: boolean
}

export const DEFAULT_SETTINGS: Settings = { showHints: true }

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key)
    if (raw === null) return fallback
    return JSON.parse(raw) as T
  } catch {
    return fallback
  }
}

function write(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch (err) {
    // Pełny limit lub tryb prywatny: aplikacja działa dalej, tylko bez zapisu.
    console.warn('Nie udało się zapisać w localStorage:', key, err)
  }
}

export const storage = {
  loadCustomDecks: () => read<Record<string, ChapterDeck>>(KEYS.customDecks, {}),
  saveCustomDecks: (decks: Record<string, ChapterDeck>) => write(KEYS.customDecks, decks),
  loadWordStats: () => read<Record<string, WordStat>>(KEYS.wordStats, {}),
  saveWordStats: (stats: Record<string, WordStat>) => write(KEYS.wordStats, stats),
  loadHighScores: () => read<HighScore[]>(KEYS.highScores, []),
  saveHighScores: (scores: HighScore[]) => write(KEYS.highScores, scores),
  loadSettings: () => ({ ...DEFAULT_SETTINGS, ...read<Partial<Settings>>(KEYS.settings, {}) }),
  saveSettings: (s: Settings) => write(KEYS.settings, s),
}

export const statKey = (deckId: string, wordId: string) => `${deckId}:${wordId}`
