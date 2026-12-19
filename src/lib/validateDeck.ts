import { stripDiacritics } from './answer'
import { GENDERS, type Gender, type ChapterDeck, type StoryScene, type StoryStep, type WordItem } from '../types'

export type ValidationResult = { ok: true; decks: ChapterDeck[]; convertedDiacritics: boolean } | { ok: false; errors: string[] }

const MAX_ERRORS = 25

type Obj = Record<string, unknown>
const isObj = (v: unknown): v is Obj => typeof v === 'object' && v !== null && !Array.isArray(v)

/**
 * Waliduje JSON z modalu importu. Przyjmuje pojedynczy obiekt ChapterDeck
 * albo tablicę takich obiektów. Komunikaty błędów wskazują ścieżkę, np.
 * `words[3].gender`. Pola errorCount i lastReviewed są opcjonalne przy imporcie.
 */
export function parseDeckJson(text: string): ValidationResult {
  if (!text.trim()) return { ok: false, errors: ['Das Feld ist leer: Füge das JSON des Sets ein.'] }
  let data: unknown
  try {
    data = JSON.parse(text)
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e)
    return { ok: false, errors: [`Ungültiges JSON: ${msg}`] }
  }

  // Die App nutzt keine polnischen Sonderzeichen: polnische Texte (Lernsprache) werden zu a/c/e/l/n/o/s/z vereinfacht.
  const before = JSON.stringify(data)
  data = deepStripDiacritics(data)
  const convertedDiacritics = JSON.stringify(data) !== before

  const errors: string[] = []
  const rawDecks = Array.isArray(data) ? data : [data]
  if (rawDecks.length === 0) return { ok: false, errors: ['Die Liste ist leer: keine Sets zum Importieren.'] }

  const decks: ChapterDeck[] = []
  const deckIds = new Set<string>()
  rawDecks.forEach((raw, i) => {
    const base = Array.isArray(data) ? `[${i}]` : ''
    const deck = validateDeck(raw, base, errors)
    if (deck) {
      if (deckIds.has(deck.id)) errors.push(`${base || 'Set'}.id: doppelte Set-id „${deck.id}”.`)
      deckIds.add(deck.id)
      decks.push(deck)
    }
  })

  if (errors.length) {
    const shown = errors.slice(0, MAX_ERRORS)
    if (errors.length > MAX_ERRORS) shown.push(`…und ${errors.length - MAX_ERRORS} weitere Fehler.`)
    return { ok: false, errors: shown }
  }
  return { ok: true, decks, convertedDiacritics }
}

/** Felder in der Lernsprache (Polnisch). Deutsche Felder behalten ihre Umlaute. */
const TARGET_KEYS = new Set(['target', 'plural', 'exampleSentence', 'promptTarget', 'options', 'correctOption'])

function deepStripDiacritics(v: unknown, inTarget = false): unknown {
  if (typeof v === 'string') return inTarget ? stripDiacritics(v) : v
  if (Array.isArray(v)) return v.map((x) => deepStripDiacritics(x, inTarget))
  if (isObj(v)) return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, deepStripDiacritics(x, TARGET_KEYS.has(k))]))
  return v
}

function path(base: string, key: string) {
  return base ? `${base}.${key}` : key
}

function reqString(o: Obj, key: string, base: string, errors: string[]): string {
  const v = o[key]
  if (typeof v !== 'string' || !v.trim()) {
    errors.push(`${path(base, key)}: erwartet wird ein nicht leerer Text (string), erhalten: ${describe(v)}.`)
    return ''
  }
  return v
}

function optString(o: Obj, key: string, base: string, errors: string[]): string | undefined {
  const v = o[key]
  if (v === undefined || v === null) return undefined
  if (typeof v !== 'string') {
    errors.push(`${path(base, key)}: falls angegeben, muss es ein Text (string) sein, erhalten: ${describe(v)}.`)
    return undefined
  }
  return v
}

function describe(v: unknown): string {
  if (v === undefined) return 'Feld fehlt'
  if (v === null) return 'null'
  if (Array.isArray(v)) return 'eine Liste'
  if (typeof v === 'string') return v.trim() ? `Text „${v.slice(0, 30)}“` : 'leerer Text'
  return typeof v
}

function validateDeck(raw: unknown, base: string, errors: string[]): ChapterDeck | null {
  const label = base || 'Set'
  if (!isObj(raw)) {
    errors.push(`${label}: erwartet wird ein ChapterDeck-Objekt, erhalten: ${describe(raw)}.`)
    return null
  }
  const id = reqString(raw, 'id', base, errors)
  const title = reqString(raw, 'title', base, errors)
  const levelHint = optString(raw, 'levelHint', base, errors)
  const order = raw.order
  if (typeof order !== 'number' || !Number.isFinite(order)) {
    errors.push(`${path(base, 'order')}: erwartet wird eine Zahl (Reihenfolge des Kapitels), erhalten: ${describe(order)}.`)
  }

  const words: WordItem[] = []
  if (!Array.isArray(raw.words)) {
    errors.push(`${path(base, 'words')}: erwartet wird eine Liste von Wörtern (darf leer sein: []).`)
  } else {
    const ids = new Set<string>()
    raw.words.forEach((rw, i) => {
      const wb = path(base, `words[${i}]`)
      const word = validateWord(rw, wb, errors)
      if (!word) return
      if (ids.has(word.id)) errors.push(`${wb}.id: doppelte Wort-id „${word.id}“ in diesem Set.`)
      ids.add(word.id)
      words.push(word)
    })
  }

  const scenes: StoryScene[] = []
  if (raw.scenes === undefined) {
    // Keine Szenen ist erlaubt: ein Set nur mit Wörtern.
  } else if (!Array.isArray(raw.scenes)) {
    errors.push(`${path(base, 'scenes')}: falls angegeben, muss es eine Liste von Szenen sein.`)
  } else {
    raw.scenes.forEach((rs, i) => {
      const scene = validateScene(rs, path(base, `scenes[${i}]`), errors)
      if (scene) scenes.push(scene)
    })
  }

  if (Array.isArray(raw.words) && raw.words.length === 0 && scenes.length === 0) {
    errors.push(`${label}: das Set enthält weder Wörter noch Szenen.`)
  }

  return { id, order: typeof order === 'number' ? order : 0, levelHint, title, words, scenes }
}

function validateWord(raw: unknown, base: string, errors: string[]): WordItem | null {
  if (!isObj(raw)) {
    errors.push(`${base}: erwartet wird ein Wort-Objekt, erhalten: ${describe(raw)}.`)
    return null
  }
  const id = reqString(raw, 'id', base, errors)
  const target = reqString(raw, 'target', base, errors)
  const native = reqString(raw, 'native', base, errors)
  const category = reqString(raw, 'category', base, errors)
  const plural = optString(raw, 'plural', base, errors)
  const exampleSentence = optString(raw, 'exampleSentence', base, errors)

  let gender: Gender | undefined
  if (raw.gender !== undefined && raw.gender !== null) {
    if (typeof raw.gender === 'string' && (GENDERS as readonly string[]).includes(raw.gender)) {
      gender = raw.gender as Gender
    } else {
      errors.push(`${base}.gender: erlaubt sind nur "m", "f" oder "n", erhalten: ${describe(raw.gender)}.`)
    }
  }

  let errorCount = 0
  if (raw.errorCount !== undefined) {
    if (typeof raw.errorCount === 'number' && Number.isInteger(raw.errorCount) && raw.errorCount >= 0) {
      errorCount = raw.errorCount
    } else {
      errors.push(`${base}.errorCount: muss eine ganze Zahl ≥ 0 sein, erhalten: ${describe(raw.errorCount)}.`)
    }
  }

  let lastReviewed: number | null = null
  const lr = raw.lastReviewed
  if (typeof lr === 'number' && Number.isFinite(lr)) lastReviewed = lr
  else if (typeof lr === 'string' && !Number.isNaN(Date.parse(lr))) lastReviewed = Date.parse(lr)
  else if (lr !== undefined && lr !== null) {
    errors.push(`${base}.lastReviewed: muss ein Zeitstempel (ms), ein ISO-Datum oder null sein, erhalten: ${describe(lr)}.`)
  }

  return { id, target, gender, plural, native, exampleSentence, category, errorCount, lastReviewed }
}

function validateScene(raw: unknown, base: string, errors: string[]): StoryScene | null {
  if (!isObj(raw)) {
    errors.push(`${base}: erwartet wird ein Szenen-Objekt, erhalten: ${describe(raw)}.`)
    return null
  }
  const id = reqString(raw, 'id', base, errors)
  const title = reqString(raw, 'title', base, errors)
  const settingDescription = reqString(raw, 'settingDescription', base, errors)
  const steps: StoryStep[] = []
  if (!Array.isArray(raw.steps) || raw.steps.length === 0) {
    errors.push(`${base}.steps: erwartet wird eine nicht leere Liste von Schritten.`)
  } else {
    raw.steps.forEach((rs, i) => {
      const sb = `${base}.steps[${i}]`
      if (!isObj(rs)) {
        errors.push(`${sb}: erwartet wird ein Schritt-Objekt, erhalten: ${describe(rs)}.`)
        return
      }
      const promptTarget = reqString(rs, 'promptTarget', sb, errors)
      const promptNativeHint = reqString(rs, 'promptNativeHint', sb, errors)
      const correctOption = reqString(rs, 'correctOption', sb, errors)
      const explanation = reqString(rs, 'explanation', sb, errors)
      let options: string[] = []
      if (!Array.isArray(rs.options) || rs.options.some((o) => typeof o !== 'string' || !o.trim())) {
        errors.push(`${sb}.options: erwartet wird eine Liste nicht leerer Texte.`)
      } else if (rs.options.length < 2 || rs.options.length > 4) {
        errors.push(`${sb}.options: erforderlich sind 2 bis 4 Optionen (Tasten 1–4), erhalten: ${rs.options.length}.`)
      } else {
        options = rs.options as string[]
        if (new Set(options).size !== options.length) errors.push(`${sb}.options: Optionen dürfen sich nicht wiederholen.`)
        if (correctOption && !options.includes(correctOption)) {
          errors.push(`${sb}.correctOption: „${correctOption}“ muss genau eine der Optionen in "options" sein.`)
        }
      }
      steps.push({ promptTarget, promptNativeHint, options, correctOption, explanation })
    })
  }
  return { id, title, settingDescription, steps }
}
