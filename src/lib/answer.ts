import type { Article } from '../types'

/**
 * Normalizacja odpowiedzi wpisywanej: wielkość liter, spacje, interpunkcja,
 * oraz zamiana ä/ö/ü/ß na ae/oe/ue/ss (po obu stronach porównania),
 * dzięki czemu "Tschuess" == "Tschüss" i "heisst" == "heißt".
 */
export function normalizeGerman(input: string): string {
  return input
    .toLowerCase()
    .normalize('NFC')
    .replace(/ä/g, 'ae')
    .replace(/ö/g, 'oe')
    .replace(/ü/g, 'ue')
    .replace(/ß/g, 'ss')
    .replace(/[’'`´]/g, '')
    .replace(/…|\.\.\./g, ' ')
    .replace(/[.,!?;:¿¡"„“”()\-–—]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

/**
 * Sprawdza odpowiedź PL → DE. Dla rzeczowników przyjmuje formę z poprawnym
 * rodzajnikiem ("der Tisch") lub sam rzeczownik ("Tisch"); zły rodzajnik = błąd.
 */
export function checkTypedAnswer(
  typed: string,
  german: string,
  article?: Article,
): { correct: boolean; articleMissing: boolean } {
  const t = normalizeGerman(typed)
  const g = normalizeGerman(german)
  if (!t) return { correct: false, articleMissing: false }
  if (!article) return { correct: t === g, articleMissing: false }
  if (t === `${article} ${g}`) return { correct: true, articleMissing: false }
  if (t === g) return { correct: true, articleMissing: true }
  return { correct: false, articleMissing: false }
}

export function displayGerman(german: string, article?: Article): string {
  return article ? `${article} ${german}` : german
}
