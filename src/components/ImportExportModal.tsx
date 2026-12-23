import { useEffect, useMemo, useState } from 'react'
import type { AppStore } from '../hooks/useAppStore'
import { scenes as nScenes, words as nWords } from '../lib/plural'
import { parseDeckJson } from '../lib/validateDeck'
import type { ChapterDeck } from '../types'
import { Button, CrossIcon } from './ui'

const EXAMPLE: ChapterDeck = {
  id: 'moj-zestaw',
  order: 7,
  levelHint: 'A1',
  title: 'Mój zestaw',
  words: [
    {
      id: 'hund',
      german: 'Hund',
      article: 'der',
      plural: 'die Hunde',
      polish: 'pies',
      exampleSentence: 'Der Hund ist klein.',
      category: 'zwierzęta',
      errorCount: 0,
      lastReviewed: null,
    },
  ],
  scenes: [
    {
      id: 'park',
      title: 'W parku',
      settingDescription: 'Spotykasz sąsiada z psem.',
      steps: [
        {
          promptGerman: 'Das ist mein Hund.',
          promptPolishHint: 'To jest mój pies.',
          options: ['Oh, der Hund ist suss!', 'Oh, die Hund ist suss!'],
          correctOption: 'Oh, der Hund ist suss!',
          explanation: '„Hund” to rodzaj męski: der Hund.',
        },
      ],
    },
  ],
}

type Tab = 'import' | 'export'

export function ImportExportModal({ store, onClose }: { store: AppStore; onClose: () => void }) {
  const [tab, setTab] = useState<Tab>('import')

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  return (
    <div
      className="fixed inset-0 z-50 flex animate-enter items-end justify-center bg-ink/25 p-3 backdrop-blur-sm sm:items-center sm:p-6"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="ie-title"
        className="flex max-h-[90vh] w-full max-w-2xl animate-pop flex-col overflow-hidden rounded-hero bg-paper shadow-[0_20px_60px_rgb(0_0_0/0.15)]"
      >
        <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-2">
          <h2 id="ie-title" className="text-base font-medium">
            Zestawy
          </h2>
          <div className="flex items-center gap-1 rounded-control bg-mist p-1 text-sm">
            {(['import', 'export'] as const).map((t) => (
              <button
                key={t}
                onClick={() => setTab(t)}
                className={`min-h-11 rounded-lg px-4 font-medium transition-[background-color,color,box-shadow] duration-200 ${tab === t ? 'bg-paper text-ink shadow-sm' : 'text-ink-soft hover:text-ink'}`}
              >
                {t === 'import' ? 'Import' : 'Eksport'}
              </button>
            ))}
          </div>
          <button onClick={onClose} className="flex h-11 w-11 items-center justify-center rounded-control text-ink-soft transition-colors hover:bg-mist hover:text-ink" aria-label="Zamknij">
            <CrossIcon className="h-4 w-4" />
          </button>
        </div>
        <div className="overflow-y-auto p-5 sm:p-6">{tab === 'import' ? <ImportTab store={store} /> : <ExportTab store={store} />}</div>
      </div>
    </div>
  )
}

function ImportTab({ store }: { store: AppStore }) {
  const [text, setText] = useState('')
  const [errors, setErrors] = useState<string[]>([])
  const [success, setSuccess] = useState<string | null>(null)

  const save = () => {
    setSuccess(null)
    const res = parseDeckJson(text)
    if (!res.ok) {
      setErrors(res.errors)
      return
    }
    setErrors([])
    const existing = new Set(store.decks.map((d) => d.id))
    store.importDecks(res.decks)
    setSuccess(
      res.decks
        .map((d) => `${existing.has(d.id) ? 'Nadpisano' : 'Dodano'}: „${d.title}” (${nWords(d.words.length)}, ${nScenes(d.scenes.length)})`)
        .join('\n') + (res.convertedUmlauts ? '\nZamieniono znaki diakrytyczne na zwykłe litery' : ''),
    )
  }

  return (
    <div className="flex flex-col gap-4">
      <p className="text-sm text-ink-soft">
        Wklej obiekt <code className="font-medium text-ink">ChapterDeck</code> albo tablicę takich obiektów. Zestaw o istniejącym{' '}
        <code className="font-medium text-ink">id</code> zostanie nadpisany (także wbudowany rozdział; można go później przywrócić w
        zakładce Eksport).
      </p>
      <textarea
        autoFocus
        value={text}
        onChange={(e) => {
          setText(e.target.value)
          setSuccess(null)
        }}
        spellCheck={false}
        rows={14}
        placeholder='{ "id": "...", "order": 7, "title": "...", "words": [...], "scenes": [...] }'
        className="w-full resize-y rounded-control border border-line bg-mist/60 p-4 font-mono text-xs leading-relaxed outline-none transition-colors focus:border-accent focus:ring-4 focus:ring-accent/15 focus:bg-paper"
      />
      {errors.length > 0 && (
        <div className="rounded-control border border-ink/20 p-4 text-sm" role="alert">
          <div className="mb-2 font-medium">Nie zapisano, popraw:</div>
          <ul className="list-disc space-y-1 pl-5 font-mono text-xs text-ink-soft">
            {errors.map((e, i) => (
              <li key={i}>{e}</li>
            ))}
          </ul>
        </div>
      )}
      {success && (
        <div className="whitespace-pre-line rounded-control bg-accent-soft p-4 text-sm font-medium text-ink" role="status">
          {success}
        </div>
      )}
      <div className="flex flex-wrap justify-between gap-2">
        <Button onClick={() => setText(JSON.stringify(EXAMPLE, null, 2))}>Wstaw przykład</Button>
        <Button variant="primary" onClick={save} disabled={!text.trim()}>
          Sprawdź i zapisz
        </Button>
      </div>
    </div>
  )
}

function ExportTab({ store }: { store: AppStore }) {
  const [deckId, setDeckId] = useState(store.decks[0]?.id ?? '')
  const [copied, setCopied] = useState(false)
  const json = useMemo(() => {
    const d = store.exportDeck(deckId)
    return d ? JSON.stringify(d, null, 2) : ''
  }, [store, deckId])

  const isCustom = store.customDeckIds.has(deckId)
  const overridesBuiltin = isCustom && store.builtinDeckIds.has(deckId)

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(json)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1500)
    } catch {
      setCopied(false)
    }
  }

  const download = () => {
    const blob = new Blob([json], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${deckId}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="flex flex-col gap-4">
      <label className="flex flex-col gap-2 text-sm text-ink-soft">
        Zestaw (eksport zawiera bieżące errorCount i lastReviewed)
        <select
          value={deckId}
          onChange={(e) => setDeckId(e.target.value)}
          className="min-h-11 rounded-control border border-line bg-paper px-4 text-ink outline-none focus:border-accent focus:ring-4 focus:ring-accent/15"
        >
          {store.decks.map((d) => (
            <option key={d.id} value={d.id}>
              {d.order}. {d.title}
              {store.customDeckIds.has(d.id) ? ' (własny)' : ''}
            </option>
          ))}
        </select>
      </label>
      <textarea
        readOnly
        value={json}
        rows={14}
        className="w-full resize-y rounded-control border border-line bg-mist/60 p-4 font-mono text-xs leading-relaxed text-ink-soft outline-none"
      />
      <div className="flex flex-wrap justify-between gap-2">
        <div className="flex gap-2">
          <Button onClick={copy}>{copied ? 'Skopiowano ✓' : 'Kopiuj'}</Button>
          <Button onClick={download}>Pobierz .json</Button>
        </div>
        {isCustom && (
          <Button
            variant="quiet"
            onClick={() => {
              store.removeCustomDeck(deckId)
              if (!overridesBuiltin) setDeckId(store.decks.find((d) => d.id !== deckId)?.id ?? '')
            }}
          >
            {overridesBuiltin ? 'Przywróć wbudowaną wersję' : 'Usuń ten zestaw'}
          </Button>
        )}
      </div>
    </div>
  )
}
