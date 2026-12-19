import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react'
import {
  WORDLE_TRIES,
  cleanGuess,
  evaluateGuess,
  nextWordleWord,
  wordleForm,
  type LetterState,
} from '../lib/wordle'
import type { PoolWord } from '../types'
import { BackLink, Button, CheckIcon, CrossIcon, Eyebrow, TargetWord, Kbd, Panel } from './ui'

interface Props {
  pool: PoolWord[]
  scopeLabel: string
  showHints: boolean
  onAnswer: (key: string, correct: boolean) => void
  onExit: () => void
}

const CELL: Record<LetterState | 'empty' | 'typing', string> = {
  correct: 'border-accent bg-accent text-white',
  present: 'border-ink bg-ink text-white',
  absent: 'border-line bg-mist text-ink-soft',
  typing: 'border-ink/40 bg-paper text-ink',
  empty: 'border-line bg-paper text-ink',
}

const STATE_LABEL: Record<LetterState, string> = {
  correct: 'an der richtigen Stelle',
  present: 'im Wort, aber an anderer Stelle',
  absent: 'nicht im Wort',
}

/** Wordle na słowach z bazy: jedno słowo na rundę, 6 prób, polskie tłumaczenie jako podpowiedź. Bez limitu czasu. */
export function WordleMode({ pool, scopeLabel, showHints, onAnswer, onExit }: Props) {
  const usedRef = useRef(new Set<string>())
  const draw = useCallback(() => {
    const w = nextWordleWord(pool, usedRef.current)
    if (w) usedRef.current.add(w.key)
    return w
  }, [pool])

  const [word, setWord] = useState<PoolWord | null>(() => draw())
  const [guesses, setGuesses] = useState<string[]>([])
  const [typed, setTyped] = useState('')
  const [shake, setShake] = useState(0)
  const [message, setMessage] = useState('')
  const [gaveUp, setGaveUp] = useState(false)
  const [won, setWon] = useState(0)
  const [played, setPlayed] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)

  const answer = word ? wordleForm(word.target)! : ''
  const win = guesses.includes(answer)
  const finished = word !== null && (win || gaveUp || guesses.length >= WORDLE_TRIES)

  const finish = useCallback(
    (ok: boolean) => {
      if (!word) return
      onAnswer(word.key, ok)
      setPlayed((n) => n + 1)
      if (ok) setWon((n) => n + 1)
    },
    [word, onAnswer],
  )

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (!word || finished) return
    if (typed.length !== answer.length) {
      setMessage(`Gib genau ${answer.length} Buchstaben ein.`)
      setShake((n) => n + 1)
      return
    }
    setMessage('')
    const next = [...guesses, typed]
    setGuesses(next)
    setTyped('')
    if (typed === answer) finish(true)
    else if (next.length >= WORDLE_TRIES) finish(false)
    else inputRef.current?.focus()
  }

  const giveUp = () => {
    if (!word || finished) return
    setGaveUp(true)
    finish(false)
  }

  const nextWord = useCallback(() => {
    const w = draw()
    setWord(w)
    setGuesses([])
    setTyped('')
    setMessage('')
    setGaveUp(false)
    if (w) window.setTimeout(() => inputRef.current?.focus(), 0)
  }, [draw])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onExit()
      else if (e.key === 'Enter' && finished && !e.repeat) nextWord()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [finished, nextWord, onExit])

  if (!word) {
    return (
      <div className="mx-auto flex max-w-xl animate-enter flex-col gap-6">
        <BackLink onClick={onExit} label="Menü" />
        <Panel className="py-10 text-center">
          <Eyebrow>Wordle</Eyebrow>
          <h1 className="mt-2 text-[28px] font-semibold tracking-[-0.01em]">
            {played > 0 ? 'Das waren alle Wörter' : 'Keine Wörter zum Raten'}
          </h1>
          <p className="mx-auto mt-2 max-w-sm text-ink-soft">
            {played > 0
              ? `Erraten: ${won} von ${played}. Wähle ein anderes Kapitel oder komm später wieder.`
              : 'In diesem Bereich gibt es keine einzelnen Wörter mit 3 bis 9 Buchstaben.'}
          </p>
          <Button variant="primary" className="mt-6 min-h-12 px-8" onClick={onExit}>
            Menü
          </Button>
        </Panel>
      </div>
    )
  }

  const len = answer.length
  const activeRow = guesses.length
  const rows = Array.from({ length: WORDLE_TRIES }, (_, r) => {
    if (r < guesses.length) return { letters: guesses[r], states: evaluateGuess(guesses[r], answer) }
    if (r === activeRow && !finished) return { letters: typed, states: null }
    return { letters: '', states: null }
  })

  return (
    <div className="mx-auto flex max-w-xl flex-col gap-5">
      <div className="flex items-center justify-between gap-4">
        <BackLink onClick={onExit} label="Menü" />
        {played > 0 && (
          <span className="tnum text-sm text-ink-soft">
            Erraten: {won} von {played}
          </span>
        )}
      </div>

      <Panel>
        <Eyebrow>Wordle · errate das polnische Wort</Eyebrow>
        <h1 className="mt-3 text-[34px] leading-tight font-semibold tracking-[-0.02em] text-balance">{word.native}</h1>
        <p className="mt-1 min-h-6 text-[15px] text-ink-soft">
          {len} Buchstaben · {word.category}
          {showHints && ` · beginnt mit „${answer[0].toUpperCase()}“`}
        </p>

        <div
          key={shake}
          role="grid"
          aria-label="Wordle-Spielfeld"
          className={`mx-auto mt-6 grid gap-1.5 ${shake ? 'animate-nudge' : ''}`}
          style={{ maxWidth: len * 56 }}
        >
          {rows.map((row, r) => (
            <div key={r} role="row" className="grid gap-1.5" style={{ gridTemplateColumns: `repeat(${len}, minmax(0, 1fr))` }}>
              {Array.from({ length: len }, (_, c) => {
                const ch = row.letters[c] ?? ''
                const st = row.states?.[c]
                const cls = st ? CELL[st] : ch ? CELL.typing : CELL.empty
                return (
                  <div
                    key={c}
                    role="gridcell"
                    aria-label={ch ? `${ch}, ${st ? STATE_LABEL[st] : 'eingegeben'}` : 'leer'}
                    style={st ? { animationDelay: `${c * 70}ms` } : undefined}
                    className={`flex aspect-square items-center justify-center rounded-xl border-2 text-[22px] font-semibold uppercase transition-colors duration-150 ${st ? 'animate-pop' : ''} ${cls}`}
                  >
                    {ch}
                  </div>
                )
              })}
            </div>
          ))}
        </div>

        <ul className="mt-4 flex flex-wrap justify-center gap-x-4 gap-y-1 text-[13px] text-ink-soft" aria-hidden>
          <li className="flex items-center gap-1.5">
            <span className="h-3 w-3 rounded bg-accent" /> richtige Stelle
          </li>
          <li className="flex items-center gap-1.5">
            <span className="h-3 w-3 rounded bg-ink" /> im Wort, andere Stelle
          </li>
          <li className="flex items-center gap-1.5">
            <span className="h-3 w-3 rounded border border-line bg-mist" /> nicht enthalten
          </li>
        </ul>

        {!finished ? (
          <form onSubmit={submit} className="mt-6">
            <div className="flex gap-2">
              <input
                ref={inputRef}
                autoFocus
                value={typed}
                onChange={(e) => {
                  setTyped(cleanGuess(e.target.value, len))
                  setMessage('')
                }}
                autoComplete="off"
                autoCapitalize="off"
                autoCorrect="off"
                spellCheck={false}
                aria-label={`Wort eingeben, ${len} Buchstaben`}
                placeholder={`${len} Buchstaben`}
                className="h-14 min-w-0 flex-1 rounded-2xl border border-line bg-mist/60 px-4 text-[19px] tracking-widest uppercase outline-none transition-colors placeholder:tracking-normal placeholder:text-ink-faint placeholder:normal-case focus:border-ink/40 focus:bg-paper"
              />
              <Button type="submit" variant="primary" className="h-14 shrink-0 rounded-2xl px-6">
                Prüfen
              </Button>
            </div>
            <div className="mt-1 flex items-center justify-between gap-3">
              <span className="text-sm text-ink-soft" role="status">
                {message || `Versuch ${activeRow + 1} von ${WORDLE_TRIES}. Ohne Sonderzeichen schreiben (z. B. a statt ą, l statt ł).`}
              </span>
              <Button variant="quiet" className="shrink-0 px-3" onClick={giveUp}>
                Aufgeben
              </Button>
            </div>
          </form>
        ) : (
          <div className="mt-6 animate-enter border-t border-line pt-4">
            <div className={`flex items-center gap-1.5 text-[17px] font-semibold ${win ? 'text-accent' : ''}`}>
              {win ? <CheckIcon /> : <CrossIcon />}
              {win ? `Richtig, Versuch ${guesses.length}` : 'Diesmal nicht'}
            </div>
            <p className="mt-1 text-[15px] text-ink-soft">
              <TargetWord target={word.target} gender={word.gender} className="font-semibold text-ink" /> · {word.native}
              {word.plural && ` · Plural: ${word.plural}`}
            </p>
            {word.exampleSentence && <p className="text-[15px] text-ink-soft">„{word.exampleSentence}”</p>}
            <div className="mt-4 flex items-center justify-end gap-3">
              <span className="text-sm text-ink-soft pointer-coarse:hidden">
                <Kbd>Enter</Kbd>
              </span>
              <Button variant="primary" onClick={nextWord}>
                Nächstes Wort
              </Button>
            </div>
          </div>
        )}
      </Panel>
      <p className="text-center text-sm text-ink-soft">{scopeLabel}</p>
    </div>
  )
}
