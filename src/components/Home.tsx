import { useState, type ReactNode } from 'react'
import type { AppStore } from '../hooks/useAppStore'
import { scenes as nScenes, words as nWords, plural } from '../lib/plural'
import { GAME_SECONDS, START_LIVES } from '../lib/survival'
import type { Scope } from '../types'
import { STEP_SECONDS } from './ContextSprint'
import { HighScoreTable } from './SurvivalArena'
import { Button, Panel } from './ui'

export type Mode = 'survival' | 'sprint' | 'browse'

interface Props {
  store: AppStore
  scope: Scope
  onScope: (s: Scope) => void
  wordCount: number
  sceneCount: number
  onStart: (m: Mode) => void
  onOpenImport: () => void
}

const sameScope = (a: Scope, b: Scope) =>
  a.kind === b.kind && (a.kind !== 'deck' || (b.kind === 'deck' && a.deckId === b.deckId))

export function Home({ store, scope, onScope, wordCount, sceneCount, onStart, onOpenImport }: Props) {
  const [confirmReset, setConfirmReset] = useState(false)
  const hardCount = store.allWords.filter((w) => w.errorCount > 0).length
  const totalScenes = store.decks.reduce((s, d) => s + d.scenes.length, 0)

  return (
    <div className="grid gap-6 animate-fade-in lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
      <section aria-labelledby="curr" className="flex flex-col gap-3">
        <h2 id="curr" className="text-sm font-semibold uppercase tracking-wide text-zinc-500">
          Program nauki
        </h2>
        <ol className="flex flex-col gap-2">
          {store.decks.map((d) => {
            const hard = store.allWords.filter((w) => w.deckId === d.id && w.errorCount > 0).length
            const active = sameScope(scope, { kind: 'deck', deckId: d.id })
            return (
              <li key={d.id}>
                <ScopeButton active={active} onClick={() => onScope({ kind: 'deck', deckId: d.id })}>
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-zinc-800 font-mono text-sm text-zinc-300">
                    {d.order}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-medium">{d.title}</span>
                    <span className="block text-xs text-zinc-500">
                      {d.levelHint && <>{d.levelHint} · </>}
                      {nWords(d.words.length)} · {nScenes(d.scenes.length)}
                      {hard > 0 && <span className="text-rose-300"> · {plural(hard, 'trudne', 'trudne', 'trudnych')}</span>}
                      {store.customDeckIds.has(d.id) && <span className="text-amber-300"> · własny</span>}
                    </span>
                  </span>
                </ScopeButton>
              </li>
            )
          })}
        </ol>
        <div className="grid grid-cols-2 gap-2">
          <ScopeButton active={scope.kind === 'all'} onClick={() => onScope({ kind: 'all' })}>
            <span>
              <span className="block font-medium">Wszystkie rozdziały</span>
              <span className="block text-xs text-zinc-500">
                {nWords(store.allWords.length)} · {nScenes(totalScenes)}
              </span>
            </span>
          </ScopeButton>
          <ScopeButton active={scope.kind === 'mistakes'} onClick={() => onScope({ kind: 'mistakes' })}>
            <span>
              <span className="block font-medium">Trudne słowa</span>
              <span className={`block text-xs ${hardCount ? 'text-rose-300' : 'text-zinc-500'}`}>
                {hardCount ? `${hardCount} do powtórki` : 'brak błędów'}
              </span>
            </span>
          </ScopeButton>
        </div>
      </section>

      <section aria-labelledby="modes" className="flex flex-col gap-3">
        <h2 id="modes" className="text-sm font-semibold uppercase tracking-wide text-zinc-500">
          Tryby
        </h2>
        <ModeCard
          title="Survival Arena"
          desc={`${GAME_SECONDS} s, ${START_LIVES} życia. Rodzajniki, DE → PL i wpisywanie PL → DE. Seria 3 z rzędu = wyższy mnożnik i +2 s.`}
          meta={wordCount ? `${nWords(wordCount)} w zakresie` : 'Brak słów w zakresie'}
          disabled={wordCount === 0}
          onStart={() => onStart('survival')}
          primary
        />
        <ModeCard
          title="Context Sprint"
          desc={`Krótkie dialogi krok po kroku, ${STEP_SECONDS} s na odpowiedź, wyjaśnienie po polsku po każdym kroku.`}
          meta={sceneCount ? `${nScenes(sceneCount)} w zakresie` : 'Brak scenek w zakresie'}
          disabled={sceneCount === 0}
          onStart={() => onStart('sprint')}
        />
        <ModeCard
          title="Przeglądaj słowa"
          desc="Nauka przed grą: rodzajnik, liczba mnoga, tłumaczenie i zdanie przykładowe."
          meta={nWords(wordCount)}
          disabled={wordCount === 0}
          onStart={() => onStart('browse')}
          cta="Otwórz"
        />
        <HighScoreTable scores={store.highScores} />
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Button onClick={onOpenImport}>Importuj zestaw (JSON)</Button>
          {confirmReset ? (
            <span className="flex items-center gap-2 text-sm">
              <span className="text-zinc-400">Usunąć wyniki i błędy?</span>
              <Button
                variant="danger"
                onClick={() => {
                  store.resetProgress()
                  setConfirmReset(false)
                }}
              >
                Tak, wyczyść
              </Button>
              <Button onClick={() => setConfirmReset(false)}>Anuluj</Button>
            </span>
          ) : (
            <button onClick={() => setConfirmReset(true)} className="text-xs text-zinc-500 hover:text-rose-300">
              Wyczyść postępy
            </button>
          )}
        </div>
      </section>
    </div>
  )
}

function ScopeButton({ active, onClick, children }: { active: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      onClick={onClick}
      aria-pressed={active}
      className={`flex w-full items-center gap-3 rounded-xl border px-3 py-2.5 text-left transition-all duration-150 ${
        active
          ? 'border-amber-400/70 bg-amber-400/10 shadow-[0_0_0_1px_rgba(251,191,36,0.25)]'
          : 'border-zinc-800 bg-zinc-900/60 hover:border-zinc-600 hover:bg-zinc-800/60'
      }`}
    >
      {children}
    </button>
  )
}

function ModeCard({
  title,
  desc,
  meta,
  disabled,
  onStart,
  primary,
  cta = 'Graj',
}: {
  title: string
  desc: string
  meta: string
  disabled: boolean
  onStart: () => void
  primary?: boolean
  cta?: string
}) {
  return (
    <Panel className="flex items-center gap-4">
      <div className="min-w-0 flex-1">
        <h3 className="font-semibold">{title}</h3>
        <p className="text-sm text-zinc-400">{desc}</p>
        <p className="mt-1 text-xs text-zinc-500">{meta}</p>
      </div>
      <Button variant={primary ? 'primary' : 'ghost'} disabled={disabled} onClick={onStart}>
        {cta}
      </Button>
    </Panel>
  )
}
