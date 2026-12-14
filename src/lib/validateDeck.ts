import { stripUmlauts } from './answer'
import { ARTICLES, type Article, type ChapterDeck, type StoryScene, type StoryStep, type WordItem } from '../types'

export type ValidationResult = { ok: true; decks: ChapterDeck[]; convertedUmlauts: boolean } | { ok: false; errors: string[] }

const MAX_ERRORS = 25

type Obj = Record<string, unknown>
const isObj = (v: unknown): v is Obj => typeof v === 'object' && v !== null && !Array.isArray(v)

/**
 * Waliduje JSON z modalu importu. Przyjmuje pojedynczy obiekt ChapterDeck
 * albo tablicę takich obiektów. Komunikaty błędów wskazują ścieżkę, np.
 * `words[3].article`. Pola errorCount i lastReviewed są opcjonalne przy imporcie.
 */
export function parseDeckJson(text: string): ValidationResult {
  if (!text.trim()) return { ok: false, errors: ['Pole jest puste: wklej JSON zestawu.'] }
  let data: unknown
  try {
    data = JSON.parse(text)
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e)
    return { ok: false, errors: [`Niepoprawny JSON: ${msg}`] }
  }

  // Aplikacja nie używa ä/ö/ü/ß: każdy tekst w zestawie jest zamieniany na a/o/u/ss.
  const before = JSON.stringify(data)
  data = deepStripUmlauts(data)
  const convertedUmlauts = JSON.stringify(data) !== before

  const errors: string[] = []
  const rawDecks = Array.isArray(data) ? data : [data]
  if (rawDecks.length === 0) return { ok: false, errors: ['Tablica jest pusta: brak zestawów do importu.'] }

  const decks: ChapterDeck[] = []
  const deckIds = new Set<string>()
  rawDecks.forEach((raw, i) => {
    const base = Array.isArray(data) ? `[${i}]` : ''
    const deck = validateDeck(raw, base, errors)
    if (deck) {
      if (deckIds.has(deck.id)) errors.push(`${base || 'zestaw'}.id: powtórzone id zestawu „${deck.id}”.`)
      deckIds.add(deck.id)
      decks.push(deck)
    }
  })

  if (errors.length) {
    const shown = errors.slice(0, MAX_ERRORS)
    if (errors.length > MAX_ERRORS) shown.push(`…i ${errors.length - MAX_ERRORS} kolejnych błędów.`)
    return { ok: false, errors: shown }
  }
  return { ok: true, decks, convertedUmlauts }
}

function deepStripUmlauts(v: unknown): unknown {
  if (typeof v === 'string') return stripUmlauts(v)
  if (Array.isArray(v)) return v.map(deepStripUmlauts)
  if (isObj(v)) return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, deepStripUmlauts(x)]))
  return v
}

function path(base: string, key: string) {
  return base ? `${base}.${key}` : key
}

function reqString(o: Obj, key: string, base: string, errors: string[]): string {
  const v = o[key]
  if (typeof v !== 'string' || !v.trim()) {
    errors.push(`${path(base, key)}: wymagany niepusty tekst (string), otrzymano ${describe(v)}.`)
    return ''
  }
  return v
}

function optString(o: Obj, key: string, base: string, errors: string[]): string | undefined {
  const v = o[key]
  if (v === undefined || v === null) return undefined
  if (typeof v !== 'string') {
    errors.push(`${path(base, key)}: jeśli podane, musi być tekstem (string), otrzymano ${describe(v)}.`)
    return undefined
  }
  return v
}

function describe(v: unknown): string {
  if (v === undefined) return 'brak pola'
  if (v === null) return 'null'
  if (Array.isArray(v)) return 'tablicę'
  if (typeof v === 'string') return v.trim() ? `tekst „${v.slice(0, 30)}”` : 'pusty tekst'
  return typeof v
}

function validateDeck(raw: unknown, base: string, errors: string[]): ChapterDeck | null {
  const label = base || 'zestaw'
  if (!isObj(raw)) {
    errors.push(`${label}: oczekiwano obiektu ChapterDeck, otrzymano ${describe(raw)}.`)
    return null
  }
  const id = reqString(raw, 'id', base, errors)
  const title = reqString(raw, 'title', base, errors)
  const levelHint = optString(raw, 'levelHint', base, errors)
  const order = raw.order
  if (typeof order !== 'number' || !Number.isFinite(order)) {
    errors.push(`${path(base, 'order')}: wymagana liczba (kolejność rozdziału), otrzymano ${describe(order)}.`)
  }

  const words: WordItem[] = []
  if (!Array.isArray(raw.words)) {
    errors.push(`${path(base, 'words')}: wymagana tablica słów (może być pusta: []).`)
  } else {
    const ids = new Set<string>()
    raw.words.forEach((rw, i) => {
      const wb = path(base, `words[${i}]`)
      const word = validateWord(rw, wb, errors)
      if (!word) return
      if (ids.has(word.id)) errors.push(`${wb}.id: powtórzone id słowa „${word.id}” w tym zestawie.`)
      ids.add(word.id)
      words.push(word)
    })
  }

  const scenes: StoryScene[] = []
  if (raw.scenes === undefined) {
    // Brak scenek jest dopuszczalny: zestaw tylko ze słowami.
  } else if (!Array.isArray(raw.scenes)) {
    errors.push(`${path(base, 'scenes')}: jeśli podane, musi być tablicą scenek.`)
  } else {
    raw.scenes.forEach((rs, i) => {
      const scene = validateScene(rs, path(base, `scenes[${i}]`), errors)
      if (scene) scenes.push(scene)
    })
  }

  if (Array.isArray(raw.words) && raw.words.length === 0 && scenes.length === 0) {
    errors.push(`${label}: zestaw nie zawiera ani słów, ani scenek.`)
  }

  return { id, order: typeof order === 'number' ? order : 0, levelHint, title, words, scenes }
}

function validateWord(raw: unknown, base: string, errors: string[]): WordItem | null {
  if (!isObj(raw)) {
    errors.push(`${base}: oczekiwano obiektu słowa, otrzymano ${describe(raw)}.`)
    return null
  }
  const id = reqString(raw, 'id', base, errors)
  const german = reqString(raw, 'german', base, errors)
  const polish = reqString(raw, 'polish', base, errors)
  const category = reqString(raw, 'category', base, errors)
  const plural = optString(raw, 'plural', base, errors)
  const exampleSentence = optString(raw, 'exampleSentence', base, errors)

  let article: Article | undefined
  if (raw.article !== undefined && raw.article !== null) {
    if (typeof raw.article === 'string' && (ARTICLES as readonly string[]).includes(raw.article)) {
      article = raw.article as Article
    } else {
      errors.push(`${base}.article: dozwolone tylko "der", "die" lub "das", otrzymano ${describe(raw.article)}.`)
    }
  }
  if (article && /^(der|die|das)\s/i.test(german)) {
    errors.push(`${base}.german: nie dopisuj rodzajnika do „${german}”; podaj go w polu "article".`)
  }

  let errorCount = 0
  if (raw.errorCount !== undefined) {
    if (typeof raw.errorCount === 'number' && Number.isInteger(raw.errorCount) && raw.errorCount >= 0) {
      errorCount = raw.errorCount
    } else {
      errors.push(`${base}.errorCount: musi być liczbą całkowitą ≥ 0, otrzymano ${describe(raw.errorCount)}.`)
    }
  }

  let lastReviewed: number | null = null
  const lr = raw.lastReviewed
  if (typeof lr === 'number' && Number.isFinite(lr)) lastReviewed = lr
  else if (typeof lr === 'string' && !Number.isNaN(Date.parse(lr))) lastReviewed = Date.parse(lr)
  else if (lr !== undefined && lr !== null) {
    errors.push(`${base}.lastReviewed: musi być znacznikiem czasu (ms), datą ISO albo null, otrzymano ${describe(lr)}.`)
  }

  return { id, german, article, plural, polish, exampleSentence, category, errorCount, lastReviewed }
}

function validateScene(raw: unknown, base: string, errors: string[]): StoryScene | null {
  if (!isObj(raw)) {
    errors.push(`${base}: oczekiwano obiektu scenki, otrzymano ${describe(raw)}.`)
    return null
  }
  const id = reqString(raw, 'id', base, errors)
  const title = reqString(raw, 'title', base, errors)
  const settingDescription = reqString(raw, 'settingDescription', base, errors)
  const steps: StoryStep[] = []
  if (!Array.isArray(raw.steps) || raw.steps.length === 0) {
    errors.push(`${base}.steps: wymagana niepusta tablica kroków.`)
  } else {
    raw.steps.forEach((rs, i) => {
      const sb = `${base}.steps[${i}]`
      if (!isObj(rs)) {
        errors.push(`${sb}: oczekiwano obiektu kroku, otrzymano ${describe(rs)}.`)
        return
      }
      const promptGerman = reqString(rs, 'promptGerman', sb, errors)
      const promptPolishHint = reqString(rs, 'promptPolishHint', sb, errors)
      const correctOption = reqString(rs, 'correctOption', sb, errors)
      const explanation = reqString(rs, 'explanation', sb, errors)
      let options: string[] = []
      if (!Array.isArray(rs.options) || rs.options.some((o) => typeof o !== 'string' || !o.trim())) {
        errors.push(`${sb}.options: wymagana tablica niepustych tekstów.`)
      } else if (rs.options.length < 2 || rs.options.length > 4) {
        errors.push(`${sb}.options: wymagane od 2 do 4 opcji (klawisze 1–4), otrzymano ${rs.options.length}.`)
      } else {
        options = rs.options as string[]
        if (new Set(options).size !== options.length) errors.push(`${sb}.options: opcje nie mogą się powtarzać.`)
        if (correctOption && !options.includes(correctOption)) {
          errors.push(`${sb}.correctOption: „${correctOption}” musi być dokładnie jedną z opcji w "options".`)
        }
      }
      steps.push({ promptGerman, promptPolishHint, options, correctOption, explanation })
    })
  }
  return { id, title, settingDescription, steps }
}
