import { useCallback, useMemo, useState } from 'react'
import { ClozeMode } from './components/ClozeMode'
import { ContextSprint } from './components/ContextSprint'
import { Home, type Mode } from './components/Home'
import { ImportExportModal } from './components/ImportExportModal'
import { SurvivalArena } from './components/SurvivalArena'
import { WordBrowser } from './components/WordBrowser'
import { WordleMode } from './components/WordleMode'
import { Switch } from './components/ui'
import { useAppStore } from './hooks/useAppStore'
import { hasCloze } from './lib/cloze'
import { hasWordle } from './lib/wordle'
import { scenesForScope, scopeLabel, wordsForScope } from './lib/pool'
import type { Scope } from './types'

export default function App() {
  const store = useAppStore()
  const [scope, setScope] = useState<Scope>(() => ({ kind: 'deck', deckId: store.decks[0]?.id ?? '' }))
  const [screen, setScreen] = useState<'home' | Mode>('home')
  const [importOpen, setImportOpen] = useState(false)

  // Wenn das gewählte Deck verschwunden ist (z. B. gelöscht), zurück zu „Alle Kapitel“.
  const effectiveScope: Scope =
    scope.kind === 'deck' && !store.decks.some((d) => d.id === scope.deckId) ? { kind: 'all' } : scope

  const words = useMemo(() => wordsForScope(effectiveScope, store.allWords), [effectiveScope, store.allWords])
  const scenes = useMemo(() => scenesForScope(effectiveScope, store.decks), [effectiveScope, store.decks])
  const clozeCount = useMemo(() => words.filter(hasCloze).length, [words])
  const wordleCount = useMemo(() => words.filter(hasWordle).length, [words])
  const label = scopeLabel(effectiveScope, store.decks)
  const goHome = useCallback(() => setScreen('home'), [])

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-30 bg-mist/80 backdrop-blur-xl backdrop-saturate-150">
        <div className="mx-auto flex h-14 max-w-3xl items-center justify-between gap-4 px-5">
          <button onClick={goHome} className="min-h-11 text-[19px] font-semibold tracking-[-0.01em]">
            Polnisch
          </button>
          <Switch
            label="Hinweise"
            checked={store.settings.showHints}
            onChange={(v) => store.updateSettings({ showHints: v })}
          />
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-5 pt-4 pb-10">
        {screen === 'home' && (
          <Home
            store={store}
            scope={effectiveScope}
            onScope={setScope}
            words={words}
            clozeCount={clozeCount}
            wordleCount={wordleCount}
            sceneCount={scenes.length}
            onStart={(m) => {
              setScreen(m)
              window.scrollTo({ top: 0 })
            }}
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
        {screen === 'cloze' && (
          <ClozeMode
            pool={words}
            allWords={store.allWords}
            scopeLabel={label}
            showHints={store.settings.showHints}
            onAnswer={store.recordAnswer}
            onExit={goHome}
          />
        )}
        {screen === 'wordle' && (
          <WordleMode
            pool={words}
            scopeLabel={label}
            showHints={store.settings.showHints}
            onAnswer={store.recordAnswer}
            onExit={goHome}
          />
        )}
        {screen === 'browse' && <WordBrowser words={words} decks={store.decks} scopeLabel={label} onExit={goHome} />}
      </main>

      {importOpen && <ImportExportModal store={store} onClose={() => setImportOpen(false)} />}
    </div>
  )
}
