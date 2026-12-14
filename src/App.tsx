import { useCallback, useMemo, useState } from 'react'
import { ContextSprint } from './components/ContextSprint'
import { Home, type Mode } from './components/Home'
import { ImportExportModal } from './components/ImportExportModal'
import { SurvivalArena } from './components/SurvivalArena'
import { WordBrowser } from './components/WordBrowser'
import { useAppStore } from './hooks/useAppStore'
import { scenesForScope, scopeLabel, wordsForScope } from './lib/pool'
import type { Scope } from './types'

export default function App() {
  const store = useAppStore()
  const [scope, setScope] = useState<Scope>(() => ({ kind: 'deck', deckId: store.decks[0]?.id ?? '' }))
  const [screen, setScreen] = useState<'home' | Mode>('home')
  const [importOpen, setImportOpen] = useState(false)

  // Jeśli wybrana talia zniknęła (np. usunięta), wróć do „Wszystkie rozdziały”.
  const effectiveScope: Scope =
    scope.kind === 'deck' && !store.decks.some((d) => d.id === scope.deckId) ? { kind: 'all' } : scope

  const words = useMemo(() => wordsForScope(effectiveScope, store.allWords), [effectiveScope, store.allWords])
  const scenes = useMemo(() => scenesForScope(effectiveScope, store.decks), [effectiveScope, store.decks])
  const label = scopeLabel(effectiveScope, store.decks)
  const goHome = useCallback(() => setScreen('home'), [])

  return (
    <div className="min-h-screen">
      <header className="border-b border-zinc-900">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-4">
          <button onClick={goHome} className="text-left">
            <span className="block text-lg font-bold tracking-tight">
              Niemiecki<span className="text-amber-400">.</span>
            </span>
            <span className="block text-xs text-zinc-500">Słówka od zera · wszystko zapisuje się lokalnie</span>
          </button>
          <label className="flex cursor-pointer items-center gap-2 text-sm text-zinc-400 select-none">
            <input
              type="checkbox"
              checked={store.settings.showHints}
              onChange={(e) => store.updateSettings({ showHints: e.target.checked })}
              className="h-4 w-4 accent-amber-400"
            />
            Podpowiedzi PL
          </label>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6">
        {screen === 'home' && (
          <Home
            store={store}
            scope={effectiveScope}
            onScope={setScope}
            wordCount={words.length}
            sceneCount={scenes.length}
            onStart={setScreen}
            onOpenImport={() => setImportOpen(true)}
          />
        )}
        {screen === 'survival' && (
          <SurvivalArena
            pool={words}
            allWords={store.allWords}
            scopeLabel={label}
            showHints={store.settings.showHints}
            highScores={store.highScores}
            onAnswer={store.recordAnswer}
            onSaveScore={store.addHighScore}
            onExit={goHome}
          />
        )}
        {screen === 'sprint' && (
          <ContextSprint scenes={scenes} scopeLabel={label} showHints={store.settings.showHints} onExit={goHome} />
        )}
        {screen === 'browse' && <WordBrowser words={words} decks={store.decks} scopeLabel={label} onExit={goHome} />}
      </main>

      {importOpen && <ImportExportModal store={store} onClose={() => setImportOpen(false)} />}
    </div>
  )
}
