export function shuffle<T>(items: readonly T[]): T[] {
  const a = [...items]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

/** Losowanie ważone; wagi muszą być > 0. */
export function weightedPick<T>(items: readonly T[], weight: (item: T) => number): T {
  const weights = items.map(weight)
  const total = weights.reduce((s, x) => s + x, 0)
  let r = Math.random() * total
  for (let i = 0; i < items.length; i++) {
    r -= weights[i]
    if (r <= 0) return items[i]
  }
  return items[items.length - 1]
}
