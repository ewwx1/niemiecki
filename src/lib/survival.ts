import type { Article, PoolWord } from '../types'
import { shuffle, weightedPick } from './random'

export type QuestionType = 'article' | 'de-pl' | 'pl-de'

export type Question =
  | { type: 'article'; word: PoolWord; options: Article[]; correct: Article }
  | { type: 'de-pl'; word: PoolWord; options: string[]; correct: string }
  | { type: 'pl-de'; word: PoolWord }

export const GAME_SECONDS = 60
export const START_LIVES = 3
export const STREAK_STEP = 3
export const STREAK_BONUS_MS = 2000
export const BASE_POINTS: Record<QuestionType, number> = { article: 10, 'de-pl': 10, 'pl-de': 20 }

/** Mnożnik rośnie o 1 co 3 poprawne odpowiedzi z rzędu. */
export const multiplierFor = (streak: number) => 1 + Math.floor(streak / STREAK_STEP)

/** Waga losowania: słowa z większą liczbą błędów pojawiają się częściej. */
export const wordWeight = (w: PoolWord) => 1 + 3 * w.errorCount

/**
 * Losuje następne pytanie.
 * - słowo: losowanie ważone errorCount, bez powtórzeń z ostatnich kilku pytań,
 * - typ: przeplatany (inny niż poprzedni, jeśli się da); pytanie o rodzajnik tylko dla rzeczowników.
 */
export function nextQuestion(
  pool: PoolWord[],
  distractorSource: PoolWord[],
  recentKeys: string[],
  lastType: QuestionType | null,
): Question {
  const blockN = Math.min(recentKeys.length, Math.max(0, pool.length - 2), 4)
  const blocked = new Set(recentKeys.slice(-blockN))
  const candidates = pool.filter((w) => !blocked.has(w.key))
  const word = weightedPick(candidates.length ? candidates : pool, wordWeight)

  const types: QuestionType[] = word.article ? ['article', 'de-pl', 'pl-de'] : ['de-pl', 'pl-de']
  const preferred = types.filter((t) => t !== lastType)
  const type = shuffle(preferred.length ? preferred : types)[0]

  if (type === 'article' && word.article) {
    return { type, word, options: ['der', 'die', 'das'], correct: word.article }
  }
  if (type === 'de-pl') {
    // Najpierw dystraktory z bieżącego zakresu, potem uzupełnienie ze wszystkich rozdziałów.
    const others = (src: PoolWord[]) => shuffle(src.filter((w) => w.key !== word.key && w.polish !== word.polish))
    const wrong = uniqueBy([...others(pool), ...others(distractorSource)], (w) => w.polish)
      .slice(0, 3)
      .map((w) => w.polish)
    return { type, word, options: shuffle([word.polish, ...wrong]), correct: word.polish }
  }
  return { type: 'pl-de', word }
}

function uniqueBy<T>(items: T[], key: (x: T) => string): T[] {
  const seen = new Set<string>()
  return items.filter((x) => {
    const k = key(x)
    if (seen.has(k)) return false
    seen.add(k)
    return true
  })
}
