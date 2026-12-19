import { useEffect, useMemo, useState } from 'react'
import type { AppStore } from '../hooks/useAppStore'
import { scenes as nScenes, words as nWords } from '../lib/plural'
import { parseDeckJson } from '../lib/validateDeck'
import type { ChapterDeck } from '../types'
import { Button, CrossIcon } from './ui'

const EXAMPLE: ChapterDeck = {
  id: 'mein-set',
  order: 7,
  levelHint: 'A1',
  title: 'Mein Set',
  words: [
    {
      id: 'pies',
      target: 'pies',
      gender: 'm',
      plural: 'psy',
      native: 'Hund',
      exampleSentence: 'Pies jest maly.',
      category: 'Tiere',
      errorCount: 0,
      lastReviewed: null,
    },
  ],
  scenes: [
    {
      id: 'park',
      title: 'Im Park',
      settingDescription: 'Du triffst einen Nachbarn mit seinem Hund.',
      steps: [
        {
          promptTarget: 'To jest moj pies.',
          promptNativeHint: 'Das ist mein Hund.',
          options: ['O, jaki on mily!', 'O, jaka on mily!'],
          correctOption: 'O, jaki on mily!',
          explanation: '„pies“ ist maskulin, deshalb „jaki“ (feminin wäre „jaka“).',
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
        className="flex max-h-[90vh] w-full max-w-2xl animate-pop flex-col overflow-hidden rounded-[28px] bg-paper shadow-[0_20px_60px_rgb(0_0_0/0.15)]"
      >
        <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-2">
          <h2 id="ie-title" className="text-[17px] font-semibold">
            Sets
          </h2>
          <div className="flex items-center gap-0.5 rounded-full bg-mist p-1 text-sm">
            {(['import', 'export'] as const).map((t) => (
              <button
                key={t}
                onClick={() => setTab(t)}
                className={`min-h-9 rounded-full px-4 font-medium transition-all duration-200 ${tab === t ? 'bg-paper text-ink shadow-sm' : 'text-ink-soft hover:text-ink'}`}
              >
                {t === 'import' ? 'Import' : 'Export'}
              </button>
            ))}
          </div>
          <button onClick={onClose} className="flex h-11 w-11 items-center justify-center rounded-full text-ink-soft transition-colors hover:bg-mist hover:text-ink" aria-label="Schließen">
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
        .map((d) => `${existing.has(d.id) ? 'Überschrieben' : 'Hinzugefügt'}: „${d.title}” (${nWords(d.words.length)}, ${nScenes(d.scenes.length)})`)
        .join('\n') + (res.convertedDiacritics ? '\nPolnische Sonderzeichen wurden zu a/c/e/l/n/o/s/z vereinfacht.' : ''),
    )
  }

  return (
    <div className="flex flex-col gap-4">
      <p className="text-[15px] text-ink-soft">
        Füge ein <code className="font-medium text-ink">ChapterDeck</code>-Objekt oder eine Liste solcher Objekte ein. Ein Set mit bereits vorhandener{' '}
        <code className="font-medium text-ink">id</code> wird überschrieben (auch ein eingebautes Kapitel; es lässt sich später im
        Tab Export wiederherstellen). Polnische Texte ohne Sonderzeichen schreiben.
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
        className="w-full resize-y rounded-2xl border border-line bg-mist/60 p-4 font-mono text-[13px] leading-relaxed outline-none transition-colors focus:border-ink/40 focus:bg-paper"
      />
      {errors.length > 0 && (
        <div className="rounded-2xl border border-ink/20 p-4 text-[15px]" role="alert">
          <div className="mb-2 font-semibold">Nicht gespeichert. Bitte korrigieren:</div>
          <ul className="list-disc space-y-1 pl-5 font-mono text-[13px] text-ink-soft">
            {errors.map((e, i) => (
              <li key={i}>{e}</li>
            ))}
          </ul>
        </div>
      )}
      {success && (
        <div className="whitespace-pre-line rounded-2xl bg-accent-soft p-4 text-[15px] font-medium text-ink" role="status">
          {success}
        </div>
      )}
      <div className="flex flex-wrap justify-between gap-2">
        <Button onClick={() => setText(JSON.stringify(EXAMPLE, null, 2))}>Beispiel einfügen</Button>
        <Button variant="primary" onClick={save} disabled={!text.trim()}>
          Prüfen und speichern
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
      <label className="flex flex-col gap-2 text-[15px] text-ink-soft">
        Set (der Export enthält aktuelle errorCount und lastReviewed)
        <select
          value={deckId}
          onChange={(e) => setDeckId(e.target.value)}
          className="min-h-11 rounded-2xl border border-line bg-paper px-4 text-ink outline-none focus:border-ink/40"
        >
          {store.decks.map((d) => (
            <option key={d.id} value={d.id}>
              {d.order}. {d.title}
              {store.customDeckIds.has(d.id) ? ' (eigenes)' : ''}
            </option>
          ))}
        </select>
      </label>
      <textarea
        readOnly
        value={json}
        rows={14}
        className="w-full resize-y rounded-2xl border border-line bg-mist/60 p-4 font-mono text-[13px] leading-relaxed text-ink-soft outline-none"
      />
      <div className="flex flex-wrap justify-between gap-2">
        <div className="flex gap-2">
          <Button onClick={copy}>{copied ? 'Kopiert ✓' : 'Kopieren'}</Button>
          <Button onClick={download}>.json herunterladen</Button>
        </div>
        {isCustom && (
          <Button
            variant="quiet"
            onClick={() => {
              store.removeCustomDeck(deckId)
              if (!overridesBuiltin) setDeckId(store.decks.find((d) => d.id !== deckId)?.id ?? '')
            }}
          >
            {overridesBuiltin ? 'Eingebaute Version wiederherstellen' : 'Dieses Set löschen'}
          </Button>
        )}
      </div>
    </div>
  )
}
