/** Polska odmiana liczebnika: plural(1,'słowo','słowa','słów') → "1 słowo", 3 → "3 słowa", 5 → "5 słów". */
export function plural(n: number, one: string, few: string, many: string): string {
  const mod10 = n % 10
  const mod100 = n % 100
  const form = n === 1 ? one : mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14) ? few : many
  return `${n} ${form}`
}

export const words = (n: number) => plural(n, 'słowo', 'słowa', 'słów')
export const scenes = (n: number) => plural(n, 'scenka', 'scenki', 'scenek')
