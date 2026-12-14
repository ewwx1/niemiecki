import { useEffect, useMemo, useState } from 'react'
import type { AppStore } from '../hooks/useAppStore'
import { scenes as nScenes, words as nWords } from '../lib/plural'
import { parseDeckJson } from '../lib/validateDeck'
import type { ChapterDeck } from '../types'
import { Button } from './ui'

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
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm animate-fade-in"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="ie-title"
        className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-zinc-700 bg-zinc-900 shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-zinc-800 px-5 py-3">
          <h2 id="ie-title" className="font-semibold">
            Zestawy JSON
          </h2>
          <div className="flex items-center gap-1 rounded-lg bg-zinc-950 p-1 text-sm">
            {(['import', 'export'] as const).map((t) => (
              <button
                key={t}
                onClick={() => setTab(t)}
                className={`rounded-md px-3 py-1 transition-colors ${tab === t ? 'bg-zinc-700 text-zinc-50' : 'text-zinc-400 hover:text-zinc-200'}`}
              >
                {t === 'import' ? 'Import' : 'Eksport'}
              </button>
            ))}
          </div>
          <button onClick={onClose} className="text-zinc-400 hover:text-zinc-100" aria-label="Zamknij">
            ✕
          </button>
        </div>
        <div className="overflow-y-auto p-5">{tab === 'import' ? <ImportTab store={store} /> : <ExportTab store={store} />}</div>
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
        .join('\n') + (res.convertedUmlauts ? '\nZamieniono ä/ö/ü/ß na a/o/u/ss.' : ''),
    )
  }

  return (
    <div className="flex flex-col gap-3">
      <p className="text-sm text-zinc-400">
        Wklej obiekt <code className="text-zinc-200">ChapterDeck</code> albo tablicę takich obiektów. Zestaw o istniejącym{' '}
        <code className="text-zinc-200">id</code> zostanie nadpisany (także wbudowany rozdział; można go później przywrócić w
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
        className="w-full resize-y rounded-lg border border-zinc-700 bg-zinc-950 p-3 font-mono text-xs leading-relaxed outline-none focus:border-amber-400"
      />
      {errors.length > 0 && (
        <div className="rounded-lg border border-rose-500/40 bg-rose-500/10 p-3 text-sm text-rose-200" role="alert">
          <div className="mb-1 font-semibold">Nie zapisano. Popraw błędy:</div>
          <ul className="list-disc space-y-0.5 pl-5 font-mono text-xs">
            {errors.map((e, i) => (
              <li key={i}>{e}</li>
            ))}
          </ul>
        </div>
      )}
      {success && (
        <div className="whitespace-pre-line rounded-lg border border-emerald-500/40 bg-emerald-500/10 p-3 text-sm text-emerald-200" role="status">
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
    <div className="flex flex-col gap-3">
      <label className="flex flex-col gap-1 text-sm text-zinc-400">
        Zestaw (eksport zawiera bieżące errorCount i lastReviewed)
        <select
          value={deckId}
          onChange={(e) => setDeckId(e.target.value)}
          className="rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-zinc-100 outline-none focus:border-amber-400"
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
        className="w-full resize-y rounded-lg border border-zinc-700 bg-zinc-950 p-3 font-mono text-xs leading-relaxed text-zinc-300 outline-none"
      />
      <div className="flex flex-wrap justify-between gap-2">
        <div className="flex gap-2">
          <Button onClick={copy}>{copied ? 'Skopiowano ✓' : 'Kopiuj'}</Button>
          <Button onClick={download}>Pobierz .json</Button>
        </div>
        {isCustom && (
          <Button
            variant="danger"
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
