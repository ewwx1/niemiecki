import type { Gender, PoolWord } from '../types'
import { shuffle, weightedPick } from './random'

export type QuestionType = 'gender' | 'recognize' | 'type'

export type Question =
  | { type: 'gender'; word: PoolWord; options: Gender[]; correct: Gender }
  | { type: 'recognize'; word: PoolWord; options: string[]; correct: string }
  | { type: 'type'; word: PoolWord }

export const GAME_SECONDS = 60
export const START_LIVES = 3
export const STREAK_STEP = 3
export const STREAK_BONUS_MS = 2000
export const BASE_POINTS: Record<QuestionType, number> = { gender: 10, 'recognize': 10, 'type': 20 }

/** Mnożnik rośnie o 1 co 3 poprawne odpowiedzi z rzędu. */
export const multiplierFor = (streak: number) => 1 + Math.floor(streak / STREAK_STEP)

/** Waga losowania: słowa z większą liczbą błędów pojawiają się częściej. */
export const wordWeight = (w: PoolWord) => 1 + 3 * w.errorCount

/**
 * Losuje następne pytanie.
 * - słowo: losowanie ważone errorCount, bez powtórzeń z ostatnich kilku pytań,
 * - typ: przeplatany (inny niż poprzedni, jeśli się da); pytanie o rodzaj tylko dla rzeczowników.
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

  const types: QuestionType[] = word.gender ? ['gender', 'recognize', 'type'] : ['recognize', 'type']
  const preferred = types.filter((t) => t !== lastType)
  const type = shuffle(preferred.length ? preferred : types)[0]

  if (type === 'gender' && word.gender) {
    return { type, word, options: ['m', 'f', 'n'], correct: word.gender }
  }
  if (type === 'recognize') {
    // Najpierw dystraktory z bieżącego zakresu, potem uzupełnienie ze wszystkich rozdziałów.
    const others = (src: PoolWord[]) => shuffle(src.filter((w) => w.key !== word.key && w.native !== word.native))
    const wrong = uniqueBy([...others(pool), ...others(distractorSource)], (w) => w.native)
      .slice(0, 3)
      .map((w) => w.native)
    return { type, word, options: shuffle([word.native, ...wrong]), correct: word.native }
  }
  return { type: 'type', word }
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
