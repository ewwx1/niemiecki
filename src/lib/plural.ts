/** Deutsche Pluralform: plural(1, 'Wort', 'Wörter') → "1 Wort", 2 → "2 Wörter". */
export function plural(n: number, one: string, many: string): string {
  return `${n} ${n === 1 ? one : many}`
}

export const words = (n: number) => plural(n, 'Wort', 'Wörter')
export const scenes = (n: number) => plural(n, 'Szene', 'Szenen')
