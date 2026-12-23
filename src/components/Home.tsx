import { useMemo, useState, type ReactNode } from 'react'
import type { AppStore } from '../hooks/useAppStore'
import { masteryRatio, scopeLabel } from '../lib/pool'
import { plural, scenes as nScenes, words as nWords } from '../lib/plural'
import { GAME_SECONDS, START_LIVES } from '../lib/survival'
import type { PoolWord, Scope } from '../types'
import { Button, CheckIcon, Chevron, Eyebrow, Progress } from './ui'

export type Mode = 'survival' | 'sprint' | 'browse' | 'cloze' | 'wordle'

interface Props {
  store: AppStore
  scope: Scope
  onScope: (s: Scope) => void
  words: PoolWord[]
  sceneCount: number
  clozeCount: number
  wordleCount: number
  onStart: (m: Mode) => void
  onOpenImport: () => void
}

const sameScope = (a: Scope, b: Scope) =>
  a.kind === b.kind && (a.kind !== 'deck' || (b.kind === 'deck' && a.deckId === b.deckId))

export function Home({ store, scope, onScope, words, sceneCount, clozeCount, wordleCount, onStart, onOpenImport }: Props) {
  const [confirmReset, setConfirmReset] = useState(false)
  const hardCount = store.allWords.filter((w) => w.errorCount > 0).length
  const totalScenes = store.decks.reduce((s, d) => s + d.scenes.length, 0)
  const deck = scope.kind === 'deck' ? store.decks.find((d) => d.id === scope.deckId) : undefined
  const progress = masteryRatio(words)
  // Słowo na dziś: stałe w ciągu doby, z wybranego zakresu.
  const spotlight = useMemo(() => (words.length ? words[Math.floor(Date.now() / 86_400_000) % words.length] : null), [words])

  const pick = (s: Scope) => {
    onScope(s)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const eyebrow = deck
    ? `Rozdział ${deck.order}${deck.levelHint ? ` · ${deck.levelHint}` : ''}`
    : scope.kind === 'all'
      ? 'Powtórka całości'
      : 'Powtórka błędów'
  const title = deck ? deck.title : scopeLabel(scope, store.decks)

  return (
    <div className="flex flex-col gap-10">
      {/* Jedno główne działanie: zagraj w wybrany zakres. */}
      <section
        key={title}
        className="animate-enter rounded-hero bg-paper px-6 py-8 shadow-[0_1px_2px_rgb(0_0_0/0.04)] sm:px-10 sm:py-12"
      >
        <div className="md:grid md:grid-cols-[minmax(0,1fr)_15rem] md:items-start md:gap-10">
          <div>
            <Eyebrow>{eyebrow}</Eyebrow>
            <h1 className="mt-2 text-[34px] leading-[1.1] font-semibold tracking-[-0.02em] text-balance sm:text-[40px]">{title}</h1>

            <div className="mt-6 max-w-sm">
              <Progress value={progress.ratio} />
              <p className="tnum mt-2 text-sm text-ink-soft">
                {words.length === 0
                  ? scope.kind === 'mistakes'
                    ? 'Brak błędów do powtórki'
                    : 'Brak słów w tym zakresie'
                  : `Opanowane: ${progress.mastered} z ${nWords(progress.total)}`}
              </p>
          </div>
          </div>
          {spotlight && <WordCard word={spotlight} />}
        </div>

        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4">
          <Button
            variant="primary"
            className="min-h-12 px-9 text-base"
            disabled={words.length === 0}
            onClick={() => onStart('survival')}
          >
            Graj
          </Button>
          <p className="text-sm text-ink-soft">
            {GAME_SECONDS} sekund, {START_LIVES} życia · trzy dobre z rzędu dają +2 s i wyższy mnożnik
          </p>
        </div>

        <Eyebrow className="mt-8 mb-2">Spokojne tryby, bez limitu czasu</Eyebrow>
        <div className="grid gap-2 sm:grid-cols-2">
          <ModeTile
            title="Zdanie z luką"
            meta={clozeCount ? plural(clozeCount, 'zdanie', 'zdania', 'zdań') : 'brak zdań'}
            disabled={clozeCount === 0}
            onClick={() => onStart('cloze')}
          />
          <ModeTile
            title="Wordle"
            meta={wordleCount ? `${nWords(wordleCount)}, 6 prób` : 'brak słów'}
            disabled={wordleCount === 0}
            onClick={() => onStart('wordle')}
          />
          <ModeTile
            title="Scenki"
            meta={sceneCount ? nScenes(sceneCount) : 'brak scenek'}
            disabled={sceneCount === 0}
            onClick={() => onStart('sprint')}
          />
          <ModeTile
            title="Słowa"
            meta="przeglądaj i ucz się"
            disabled={words.length === 0}
            onClick={() => onStart('browse')}
          />
        </div>
      </section>

      <Group title="Rozdziały">
        {store.decks.map((d) => {
          const m = masteryRatio(store.allWords.filter((w) => w.deckId === d.id))
          return (
            <Row
              key={d.id}
              active={sameScope(scope, { kind: 'deck', deckId: d.id })}
              onClick={() => pick({ kind: 'deck', deckId: d.id })}
              lead={d.order}
              title={d.title}
              meta={`${nWords(d.words.length)} · ${nScenes(d.scenes.length)}${store.customDeckIds.has(d.id) ? ' · własny' : ''}`}
              trail={m.mastered > 0 ? `${Math.round(m.ratio * 100)}%` : undefined}
            />
          )
        })}
      </Group>

      <Group title="Powtórki">
        <Row
          active={scope.kind === 'all'}
          onClick={() => pick({ kind: 'all' })}
          title="Wszystkie rozdziały"
          meta={`${nWords(store.allWords.length)} · ${nScenes(totalScenes)}`}
        />
        <Row
          active={scope.kind === 'mistakes'}
          onClick={() => pick({ kind: 'mistakes' })}
          title="Trudne słowa"
          meta={hardCount ? `${plural(hardCount, 'słowo', 'słowa', 'słów')} do powtórki` : 'Brak błędów'}
        />
      </Group>

      <Group title="Najlepsze wyniki">
        {store.highScores.length === 0 ? (
          <p className="px-5 py-4 text-sm text-ink-soft">Zagraj pierwszą rundę, żeby zobaczyć wynik</p>
        ) : (
          store.highScores.map((s, i) => (
            <div key={`${s.date}-${i}`} className="flex min-h-12 items-center gap-4 px-5 py-3 text-sm">
              <span className="tnum w-5 text-center text-ink-soft">{i + 1}</span>
              <span className="tnum w-14 font-medium">{s.score}</span>
              <span className="min-w-0 flex-1 truncate text-ink-soft">{s.scope}</span>
              <span className="tnum hidden text-sm text-ink-soft sm:inline">{new Date(s.date).toLocaleDateString('pl-PL')}</span>
            </div>
          ))
        )}
      </Group>

      <footer className="flex flex-wrap items-center justify-between gap-3 pb-6">
        <Button onClick={onOpenImport}>Importuj zestaw (JSON)</Button>
        {confirmReset ? (
          <span className="flex animate-enter items-center gap-1">
            <span className="mr-1 text-sm text-ink-soft">Usunąć wyniki i błędy?</span>
            <Button
              variant="quiet"
              className="text-ink"
              onClick={() => {
                store.resetProgress()
                setConfirmReset(false)
              }}
            >
              Usuń
            </Button>
            <Button variant="quiet" onClick={() => setConfirmReset(false)}>
              Anuluj
            </Button>
          </span>
        ) : (
          <Button variant="quiet" onClick={() => setConfirmReset(true)}>
            Wyczyść postępy
          </Button>
        )}
      </footer>
    </div>
  )
}

function WordCard({ word }: { word: PoolWord }) {
  return (
    <aside aria-label="Słowo na dziś" className="hidden rounded-card bg-mist p-5 md:block">
      <Eyebrow>Słowo na dziś</Eyebrow>
      <div className="mt-4 text-base text-ink-soft">{word.article ?? '\u00a0'}</div>
      <div className="text-[34px] leading-tight font-semibold tracking-[-0.02em]">{word.german}</div>
      <div className="mt-1 text-base">{word.polish}</div>
      {(word.plural || word.exampleSentence) && (
        <div className="mt-4 space-y-1 border-t border-ink/10 pt-3 text-sm text-ink-soft">
          {word.plural && <div>l.mn. {word.plural}</div>}
          {word.exampleSentence && <div>„{word.exampleSentence}”</div>}
        </div>
      )}
    </aside>
  )
}

function ModeTile({ title, meta, disabled, onClick }: { title: string; meta: string; disabled: boolean; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className="flex min-h-14 items-center justify-between gap-3 rounded-control border border-line bg-paper px-4 py-3 text-left transition-[transform,border-color,opacity] duration-150 hover:border-ink/30 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-40"
    >
      <span>
        <span className="block text-base font-medium">{title}</span>
        <span className="tnum block text-sm text-ink-soft">{meta}</span>
      </span>
      <Chevron />
    </button>
  )
}

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <Eyebrow className="mb-2 px-5">{title}</Eyebrow>
      <div className="stagger divide-y divide-line overflow-hidden rounded-card bg-paper shadow-[0_1px_2px_rgb(0_0_0/0.04)]">
        {children}
      </div>
    </section>
  )
}

function Row({
  active,
  onClick,
  lead,
  title,
  meta,
  trail,
}: {
  active: boolean
  onClick: () => void
  lead?: ReactNode
  title: string
  meta: string
  trail?: string
}) {
  return (
    <button
      onClick={onClick}
      aria-pressed={active}
      className="flex min-h-16 w-full items-center gap-4 px-5 py-3 text-left transition-colors duration-150 hover:bg-mist/60 active:bg-mist"
    >
      {lead !== undefined && <span className="tnum w-5 text-center text-sm font-medium text-ink-soft">{lead}</span>}
      <span className="min-w-0 flex-1">
        <span className={`line-clamp-2 block text-base leading-snug ${active ? 'font-semibold' : 'font-medium'}`}>{title}</span>
        <span className="block truncate text-sm text-ink-soft">{meta}</span>
      </span>
      {trail && <span className="tnum text-sm text-ink-soft">{trail}</span>}
      {active ? <CheckIcon className="h-5 w-5 shrink-0 text-ink" /> : <Chevron />}
    </button>
  )
}
