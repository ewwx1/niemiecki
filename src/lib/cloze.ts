import type { PoolWord } from '../types'
import { stripDiacritics } from './answer'
import { shuffle, weightedPick } from './random'
import { wordWeight } from './survival'

export const CLOZE_ROUND = 10

export interface ClozeQuestion {
  word: PoolWord
  /** Tekst zdania przed luką i po niej. */
  before: string
  after: string
  /** Słowo tak, jak stoi w zdaniu (wielkość liter z przykładu). */
  written: string
  options: PoolWord[]
}

const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

/** Słowo bez końcowej interpunkcji i wielokropka, np. „Ich mag …” → „Ich mag”. */
const core = (target: string) => target.replace(/[\s….?!]+$/u, '').trim()

/**
 * Szuka słowa w zdaniu przykładowym (bez rozróżniania wielkości liter, na granicy słów).
 * Zwraca null, gdy zdania brak albo słowo jest w nim odmienione (np. lernen → lerne).
 */
export function splitSentence(word: Pick<PoolWord, 'target' | 'exampleSentence'>) {
  const sentence = word.exampleSentence
  const target = core(word.target)
  if (!sentence || !target) return null
  const re = new RegExp(`(?<![\\p{L}])${escapeRe(target)}(?![\\p{L}])`, 'iu')
  const m = re.exec(sentence)
  if (!m) return null
  return { before: sentence.slice(0, m.index), written: m[0], after: sentence.slice(m.index + m[0].length) }
}

export const hasCloze = (w: PoolWord) => splitSentence(w) !== null

/** Losuje pytanie z puli słów, które mają zdanie z luką; priorytet dla słów z błędami. */
export function nextCloze(pool: PoolWord[], distractors: PoolWord[], used: Set<string>): ClozeQuestion | null {
  const candidates = pool.filter((w) => !used.has(w.key) && hasCloze(w))
  if (candidates.length === 0) return null
  const word = weightedPick(candidates, wordWeight)
  const parts = splitSentence(word)!

  // Dystraktory: ta sama długość (liczba wyrazów) i kategoria, potem ta sama długość, potem reszta.
  // Dzięki temu do luki na jedno słowo nie trafia całe zdanie, które od razu odpada.
  const others = [...pool, ...distractors].filter((w) => w.key !== word.key)
  const len = (w: PoolWord) => core(w.target).split(/\s+/).length
  const sameLen = others.filter((o) => len(o) === len(word))
  const seen = new Set([word.target])
  const picks: PoolWord[] = []
  const tiers = [shuffle(sameLen.filter((o) => o.category === word.category)), shuffle(sameLen), shuffle(others)]
  for (const w of tiers.flat()) {
    if (picks.length === 3) break
    if (seen.has(w.target)) continue
    seen.add(w.target)
    picks.push(w)
  }
  return { word, ...parts, options: shuffle([word, ...picks]) }
}

/** Do testów i porównań: zdanie bez znaków diakrytycznych. */
export const plainSentence = (s: string) => stripDiacritics(s)
