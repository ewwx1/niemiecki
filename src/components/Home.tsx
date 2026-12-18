import { useState, type ReactNode } from 'react'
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
        className="animate-enter rounded-[28px] bg-paper px-6 py-8 shadow-[0_1px_2px_rgb(0_0_0/0.04)] sm:px-10 sm:py-12"
      >
        <Eyebrow>{eyebrow}</Eyebrow>
        <h1 className="mt-2 text-[34px] leading-[1.1] font-semibold tracking-[-0.02em] text-balance sm:text-5xl">{title}</h1>

        <div className="mt-6 max-w-sm">
          <Progress value={progress.ratio} />
          <p className="tnum mt-2 text-sm text-ink-soft">
            {words.length === 0
              ? scope.kind === 'mistakes'
                ? 'Brak błędów do powtórki.'
                : 'Brak słów w tym zakresie.'
              : `Opanowane: ${progress.mastered} z ${nWords(progress.total)}`}
          </p>
        </div>

        <div className="mt-8 grid grid-cols-2 gap-3 sm:flex sm:flex-wrap sm:items-center">
          <Button
            variant="primary"
            className="col-span-2 min-h-12 px-9 text-base"
            disabled={words.length === 0}
            onClick={() => onStart('survival')}
          >
            Graj
          </Button>
          <Button disabled={sceneCount === 0} onClick={() => onStart('sprint')}>
            Scenki <span className="tnum text-ink-soft">{sceneCount}</span>
          </Button>
          <Button disabled={words.length === 0} onClick={() => onStart('browse')}>
            Słowa <span className="tnum text-ink-soft">{words.length}</span>
          </Button>
        </div>
        <p className="mt-4 text-sm text-ink-soft">
          {GAME_SECONDS} sekund, {START_LIVES} życia. Trzy dobre odpowiedzi z rzędu: +2 s i wyższy mnożnik.
        </p>
      </section>

      <Group title="Spokojne tryby">
        <Row
          active={false}
          nav
          disabled={clozeCount === 0}
          onClick={() => onStart('cloze')}
          title="Zdanie z luką"
          meta={clozeCount ? `Bez limitu czasu · ${plural(clozeCount, 'zdanie', 'zdania', 'zdań')}` : 'Brak zdań w tym zakresie'}
        />
        <Row
          active={false}
          nav
          disabled={wordleCount === 0}
          onClick={() => onStart('wordle')}
          title="Wordle"
          meta={wordleCount ? `Odgadnij słowo w 6 próbach · ${nWords(wordleCount)}` : 'Brak pasujących słów w tym zakresie'}
        />
      </Group>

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
          <p className="px-5 py-4 text-[15px] text-ink-soft">Zagraj pierwszą rundę, żeby zobaczyć wynik.</p>
        ) : (
          store.highScores.map((s, i) => (
            <div key={`${s.date}-${i}`} className="flex min-h-12 items-center gap-4 px-5 py-2.5 text-[15px]">
              <span className="tnum w-5 text-center text-ink-soft">{i + 1}</span>
              <span className="tnum w-14 font-semibold">{s.score}</span>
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

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <Eyebrow className="mb-2 px-5">{title}</Eyebrow>
      <div className="stagger divide-y divide-line overflow-hidden rounded-3xl bg-paper shadow-[0_1px_2px_rgb(0_0_0/0.04)]">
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
  disabled = false,
  nav = false,
}: {
  active: boolean
  disabled?: boolean
  nav?: boolean
  onClick: () => void
  lead?: ReactNode
  title: string
  meta: string
  trail?: string
}) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      aria-pressed={nav ? undefined : active}
      className="flex min-h-16 disabled:pointer-events-none disabled:opacity-40 w-full items-center gap-4 px-5 py-3 text-left transition-colors duration-150 hover:bg-mist/60 active:bg-mist"
    >
      {lead !== undefined && <span className="tnum w-5 text-center text-[15px] font-semibold text-ink-soft">{lead}</span>}
      <span className="min-w-0 flex-1">
        <span className={`line-clamp-2 block text-[17px] leading-snug ${active ? 'font-semibold' : 'font-medium'}`}>{title}</span>
        <span className="block truncate text-sm text-ink-soft">{meta}</span>
      </span>
      {trail && <span className="tnum text-sm text-ink-soft">{trail}</span>}
      {active ? <CheckIcon className="h-5 w-5 shrink-0 text-ink" /> : <Chevron />}
    </button>
  )
}
