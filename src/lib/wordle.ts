import type { PoolWord } from '../types'
import { stripDiacritics } from './answer'
import { weightedPick } from './random'
import { wordWeight } from './survival'

export const WORDLE_TRIES = 6
export const WORDLE_MIN = 3
export const WORDLE_MAX = 9

export type LetterState = 'correct' | 'present' | 'absent'

/** Słowo do Wordle: jedno słowo z liter a–z (bez spacji, cyfr, znaków specjalnych). */
export function wordleForm(target: string): string | null {
  const s = stripDiacritics(target).toLowerCase()
  return /^[a-z]+$/.test(s) && s.length >= WORDLE_MIN && s.length <= WORDLE_MAX ? s : null
}

export const hasWordle = (w: PoolWord) => wordleForm(w.target) !== null

/** Czyści wpis do liter a–z (polskie znaki → a–z) i przycina do długości słowa. */
export function cleanGuess(input: string, length: number): string {
  return stripDiacritics(input).toLowerCase().replace(/[^a-z]/g, '').slice(0, length)
}

/** Ocena zgadywania z poprawną obsługą powtórzonych liter (dwa przebiegi jak w Wordle). */
export function evaluateGuess(guess: string, answer: string): LetterState[] {
  const result: LetterState[] = Array(answer.length).fill('absent')
  const left = new Map<string, number>()
  for (let i = 0; i < answer.length; i++) {
    if (guess[i] === answer[i]) result[i] = 'correct'
    else left.set(answer[i], (left.get(answer[i]) ?? 0) + 1)
  }
  for (let i = 0; i < answer.length; i++) {
    if (result[i] === 'correct') continue
    const n = left.get(guess[i]) ?? 0
    if (n > 0) {
      result[i] = 'present'
      left.set(guess[i], n - 1)
    }
  }
  return result
}

export function nextWordleWord(pool: PoolWord[], used: Set<string>): PoolWord | null {
  const candidates = pool.filter((w) => !used.has(w.key) && hasWordle(w))
  return candidates.length ? weightedPick(candidates, wordWeight) : null
}
