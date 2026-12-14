import type { Article, WordItem } from '../types'

/** Pomocnik do zwięzłego zapisu danych startowych. */
export function w(
  id: string,
  german: string,
  polish: string,
  category: string,
  extra: { article?: Article; plural?: string; example?: string } = {},
): WordItem {
  return {
    id,
    german,
    polish,
    category,
    article: extra.article,
    plural: extra.plural,
    exampleSentence: extra.example,
    errorCount: 0,
    lastReviewed: null,
  }
}
