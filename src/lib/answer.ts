/** Polnische Sonderzeichen → einfache Buchstaben: ą→a, ć→c, ę→e, ł→l, ń→n, ó→o, ś→s, ź/ż→z. Die App nutzt keine Sonderzeichen. */
export function stripDiacritics(input: string): string {
  return input
    .normalize('NFC')
    .replace(/ł/g, 'l')
    .replace(/Ł/g, 'L')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .normalize('NFC')
}

/**
 * Normalisierung getippter Antworten: Groß-/Kleinschreibung, Leerzeichen, Satzzeichen
 * und polnische Sonderzeichen (falls jemand sie doch tippt).
 */
export function normalizeText(input: string): string {
  return stripDiacritics(input)
    .toLowerCase()
    .replace(/[’'`´]/g, '')
    .replace(/…|\.\.\./g, ' ')
    .replace(/[.,!?;:¿¡"„“”()\-–—]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

/** Prüft die Antwort Deutsch → Polnisch. Geschlecht wird nicht getippt, nur das Wort. */
export function checkTypedAnswer(typed: string, target: string): { correct: boolean } {
  const t = normalizeText(typed)
  if (!t) return { correct: false }
  return { correct: t === normalizeText(target) }
}
