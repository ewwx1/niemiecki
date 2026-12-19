import type { Gender, WordItem } from '../types'

/** Hilfsfunktion für die kompakte Schreibweise der Startdaten. */
export function w(
  id: string,
  target: string,
  native: string,
  category: string,
  extra: { gender?: Gender; plural?: string; example?: string } = {},
): WordItem {
  return {
    id,
    target,
    native,
    category,
    gender: extra.gender,
    plural: extra.plural,
    exampleSentence: extra.example,
    errorCount: 0,
    lastReviewed: null,
  }
}
