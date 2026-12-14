import type { Article } from '../types'

/** Zamienia niemieckie znaki na proste litery: ä→a, ö→o, ü→u, ß→ss. Aplikacja nie używa umlautów. */
export function stripUmlauts(input: string): string {
  return input
    .replace(/ä/g, 'a')
    .replace(/ö/g, 'o')
    .replace(/ü/g, 'u')
    .replace(/Ä/g, 'A')
    .replace(/Ö/g, 'O')
    .replace(/Ü/g, 'U')
    .replace(/ß/g, 'ss')
}

/**
 * Normalizacja odpowiedzi wpisywanej: wielkość liter, spacje, interpunkcja,
 * oraz ä/ö/ü/ß → a/o/u/ss, gdyby ktoś je jednak wpisał.
 */
export function normalizeGerman(input: string): string {
  return stripUmlauts(input.normalize('NFC'))
    .toLowerCase()
    .replace(/[’'`´]/g, '')
    .replace(/…|\.\.\./g, ' ')
    .replace(/[.,!?;:¿¡"„“”()\-–—]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

/** Zapis ae/oe/ue → a/o/u, żeby „tschuess” i „tschuss” znaczyły to samo. */
const collapseDigraphs = (s: string) => s.replace(/ae/g, 'a').replace(/oe/g, 'o').replace(/ue/g, 'u')

/** Równość z tolerancją dla zapisu ae/oe/ue (stosowane po obu stronach). */
function sameGerman(a: string, b: string): boolean {
  return a === b || collapseDigraphs(a) === collapseDigraphs(b)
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
  if (!article) return { correct: sameGerman(t, g), articleMissing: false }
  if (sameGerman(t, `${article} ${g}`)) return { correct: true, articleMissing: false }
  if (sameGerman(t, g)) return { correct: true, articleMissing: true }
  return { correct: false, articleMissing: false }
}

export function displayGerman(german: string, article?: Article): string {
  return article ? `${article} ${german}` : german
}
