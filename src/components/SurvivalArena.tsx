import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from 'react'
import { useCountdown } from '../hooks/useCountdown'
import { checkTypedAnswer, displayGerman } from '../lib/answer'
import {
  BASE_POINTS,
  GAME_SECONDS,
  START_LIVES,
  STREAK_BONUS_MS,
  STREAK_STEP,
  multiplierFor,
  nextQuestion,
  type Question,
  type QuestionType,
} from '../lib/survival'
import type { HighScore, PoolWord } from '../types'
import { ARTICLE_STYLE, Button, GermanWord, Kbd, Lives, Panel, TimerBar } from './ui'

interface Props {
  pool: PoolWord[]
  allWords: PoolWord[]
  scopeLabel: string
  showHints: boolean
  highScores: HighScore[]
  onAnswer: (key: string, correct: boolean) => void
  onSaveScore: (entry: HighScore) => number
  onExit: () => void
}

interface Feedback {
  correct: boolean
  given: string
  points: number
  bonus: boolean
  note?: string
  shownAt: number
}

interface Mistake {
  word: PoolWord
  given: string
  type: QuestionType
}

const TYPE_LABEL: Record<QuestionType, string> = {
  article: 'Rodzajnik',
  'de-pl': 'Niemiecki → polski',
  'pl-de': 'Polski → niemiecki (wpisz)',
}

const CORRECT_DELAY = 700
const WRONG_DELAY = 2600
const MIN_FEEDBACK_MS = 250

export function SurvivalArena(props: Props) {
  const [round, setRound] = useState(0)
  return <SurvivalRound key={round} {...props} onRestart={() => setRound((r) => r + 1)} />
}

function SurvivalRound({
  pool,
  allWords,
  scopeLabel,
  showHints,
  highScores,
  onAnswer,
  onSaveScore,
  onExit,
  onRestart,
}: Props & { onRestart: () => void }) {
  // Zakres słów zamrożony na start gry (np. „Trudne słowa” nie kurczy się w trakcie),
  // ale errorCount czytany na bieżąco, by priorytet reagował na błędy.
  const [poolKeys] = useState(() => new Set(pool.map((w) => w.key)))
  const livePool = useMemo(() => allWords.filter((w) => poolKeys.has(w.key)), [allWords, poolKeys])
  const livePoolRef = useRef(livePool)
  livePoolRef.current = livePool

  const recentRef = useRef<string[]>([])
  const lastTypeRef = useRef<QuestionType | null>(null)
  const draw = useCallback((): Question => {
    const q = nextQuestion(livePoolRef.current, allWords, recentRef.current, lastTypeRef.current)
    recentRef.current = [...recentRef.current.slice(-6), q.word.key]
    lastTypeRef.current = q.type
    return q
  }, [allWords])

  const [question, setQuestion] = useState<Question>(() => draw())
  const [feedback, setFeedback] = useState<Feedback | null>(null)
  const [typed, setTyped] = useState('')
  const [score, setScore] = useState(0)
  const [lives, setLives] = useState(START_LIVES)
  const [streak, setStreak] = useState(0)
  const [bestStreak, setBestStreak] = useState(0)
  const [correctCount, setCorrectCount] = useState(0)
  const [mistakes, setMistakes] = useState<Mistake[]>([])
  const [over, setOver] = useState<null | { reason: 'time' | 'lives'; rank: number }>(null)

  const stateRef = useRef({ score, bestStreak, correctCount })
  stateRef.current = { score, bestStreak, correctCount }

  const finishedRef = useRef(false)
  const finish = useCallback(
    (reason: 'time' | 'lives') => {
      if (finishedRef.current) return
      finishedRef.current = true
      const s = stateRef.current
      const rank =
        s.score > 0
          ? onSaveScore({ score: s.score, bestStreak: s.bestStreak, correct: s.correctCount, scope: scopeLabel, date: Date.now() })
          : -1
      setOver({ reason, rank })
    },
    [onSaveScore, scopeLabel],
  )

  const timer = useCountdown(GAME_SECONDS * 1000, !feedback && !over, () => finish('time'))

  const answer = useCallback(
    (given: string) => {
      if (feedback || over) return
      let correct: boolean
      let note: string | undefined
      if (question.type === 'pl-de') {
        const res = checkTypedAnswer(given, question.word.german, question.word.article)
        correct = res.correct
        if (res.articleMissing) note = `Pamiętaj rodzajnik: ${displayGerman(question.word.german, question.word.article)}`
      } else {
        correct = given === question.correct
      }

      onAnswer(question.word.key, correct)

      if (correct) {
        const newStreak = streak + 1
        const mult = multiplierFor(newStreak)
        const points = BASE_POINTS[question.type] * mult
        const bonus = newStreak % STREAK_STEP === 0
        if (bonus) timer.add(STREAK_BONUS_MS)
        setStreak(newStreak)
        setBestStreak((b) => Math.max(b, newStreak))
        setScore((s) => s + points)
        setCorrectCount((c) => c + 1)
        setFeedback({ correct, given, points, bonus, note, shownAt: performance.now() })
      } else {
        setStreak(0)
        setLives((l) => l - 1)
        setMistakes((m) => [...m, { word: question.word, given, type: question.type }])
        setFeedback({ correct, given, points: 0, bonus: false, shownAt: performance.now() })
      }
    },
    [feedback, over, question, onAnswer, streak, timer],
  )

  const advance = useCallback(() => {
    if (!feedback || over) return
    if (lives <= 0) {
      finish('lives')
      return
    }
    setFeedback(null)
    setTyped('')
    setQuestion(draw())
  }, [feedback, over, lives, finish, draw])

  // Automatyczne przejście dalej po informacji zwrotnej.
  useEffect(() => {
    if (!feedback || over) return
    const id = window.setTimeout(advance, feedback.correct ? CORRECT_DELAY : WRONG_DELAY)
    return () => window.clearTimeout(id)
  }, [feedback, over, advance])

  // Skróty klawiszowe: 1–4 wybór, Enter dalej, Esc wyjście.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onExit()
        return
      }
      if (over) {
        if (e.key === 'Enter') onRestart()
        return
      }
      if (feedback) {
        if ((e.key === 'Enter' || e.key === ' ') && performance.now() - feedback.shownAt > MIN_FEEDBACK_MS) {
          e.preventDefault()
          advance()
        }
        return
      }
      if (question.type !== 'pl-de' && /^[1-4]$/.test(e.key)) {
        const opt = question.options[Number(e.key) - 1]
        if (opt) answer(opt)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [question, feedback, over, answer, advance, onExit, onRestart])

  const onSubmit = (e: FormEvent) => {
    e.preventDefault()
    if (typed.trim()) answer(typed)
  }

  const multiplier = multiplierFor(streak)

  if (over) {
    return (
      <GameOver
        reason={over.reason}
        rank={over.rank}
        score={score}
        bestStreak={bestStreak}
        correct={correctCount}
        mistakes={mistakes}
        highScores={highScores}
        onRestart={onRestart}
        onExit={onExit}
      />
    )
  }

  const w = question.word
  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-5 animate-fade-in">
      <div className="flex items-center justify-between gap-4">
        <button onClick={onExit} className="text-sm text-zinc-400 hover:text-zinc-200">
          ← Menu <Kbd>Esc</Kbd>
        </button>
        <span className="truncate text-xs text-zinc-500">{scopeLabel}</span>
      </div>

      <TimerBar remainingMs={timer.remaining} totalMs={GAME_SECONDS * 1000} />

      <div className="flex items-center justify-between">
        <Lives lives={lives} max={START_LIVES} />
        <div className="flex items-center gap-4">
          <div className="text-right">
            <div className="text-xs uppercase tracking-wide text-zinc-500">Seria</div>
            <div className="font-mono text-lg tabular-nums">{streak}</div>
          </div>
          <div
            key={multiplier}
            className={`rounded-lg px-2.5 py-1 font-mono text-lg font-bold animate-pop ${
              multiplier > 1 ? 'bg-amber-400 text-zinc-950' : 'bg-zinc-800 text-zinc-400'
            }`}
            title={`Mnożnik rośnie o 1 co ${STREAK_STEP} poprawne odpowiedzi z rzędu`}
          >
            ×{multiplier}
          </div>
          <div className="text-right">
            <div className="text-xs uppercase tracking-wide text-zinc-500">Wynik</div>
            <div className="font-mono text-2xl font-bold tabular-nums">{score}</div>
          </div>
        </div>
      </div>

      <Panel className={`relative ${feedback && !feedback.correct ? 'animate-shake' : ''}`}>
        <div className="mb-4 text-xs uppercase tracking-wide text-zinc-500">{TYPE_LABEL[question.type]}</div>

        {question.type === 'article' && (
          <>
            <div className="mb-1 text-4xl font-semibold">{w.german}</div>
            {showHints && <div className="mb-5 text-zinc-400">{w.polish}</div>}
            <div className="grid grid-cols-3 gap-3">
              {question.options.map((a, i) => (
                <OptionButton
                  key={a}
                  index={i}
                  label={a}
                  className={`font-mono text-xl ${ARTICLE_STYLE[a].button}`}
                  state={optionState(feedback, a, question.correct)}
                  onClick={() => answer(a)}
                />
              ))}
            </div>
          </>
        )}

        {question.type === 'de-pl' && (
          <>
            <GermanWord german={w.german} article={w.article} className="mb-1 text-4xl font-semibold" />
            {showHints && w.plural && <div className="mb-1 text-sm text-zinc-500">l.mn.: {w.plural}</div>}
            <div className="mb-5" />
            <div className="grid gap-3 sm:grid-cols-2">
              {question.options.map((o, i) => (
                <OptionButton
                  key={o}
                  index={i}
                  label={o}
                  state={optionState(feedback, o, question.correct)}
                  onClick={() => answer(o)}
                />
              ))}
            </div>
          </>
        )}

        {question.type === 'pl-de' && (
          <form onSubmit={onSubmit}>
            <div className="mb-1 text-3xl font-semibold">{w.polish}</div>
            <div className="mb-4 text-sm text-zinc-400">
              {w.article ? 'Rzeczownik: wpisz z rodzajnikiem, np. „der …”.' : `Kategoria: ${w.category}.`}
              {showHints && (
                <span className="ml-2 text-zinc-500">
                  Podpowiedź: zaczyna się na „{w.german.charAt(0)}”, {w.german.length} znaków.
                </span>
              )}
            </div>
            <div className="flex gap-2">
              <input
                autoFocus
                value={typed}
                onChange={(e) => setTyped(e.target.value)}
                disabled={!!feedback}
                autoComplete="off"
                autoCapitalize="off"
                spellCheck={false}
                placeholder="Wpisz po niemiecku…"
                className="min-w-0 flex-1 rounded-lg border border-zinc-700 bg-zinc-950 px-4 py-3 text-lg outline-none transition-colors focus:border-amber-400 disabled:opacity-60"
              />
              <Button type="submit" variant="primary" className="shrink-0" disabled={!!feedback || !typed.trim()}>
                OK <span className="ml-1 opacity-70">↵</span>
              </Button>
            </div>
            <div className="mt-2 flex items-center justify-between text-xs text-zinc-500">
              <span>Wielkość liter i interpunkcja nie mają znaczenia.</span>
              <button type="button" disabled={!!feedback} onClick={() => answer('')} className="shrink-0 hover:text-zinc-300">
                Nie wiem
              </button>
            </div>
          </form>
        )}

        {feedback && <FeedbackLine feedback={feedback} question={question} />}
      </Panel>

      {!feedback && question.type !== 'pl-de' && (
        <p className="text-center text-xs text-zinc-500">
          Klawisze <Kbd>1</Kbd>–<Kbd>{question.options.length}</Kbd> wybierają odpowiedź.
        </p>
      )}
    </div>
  )
}

type OptState = 'idle' | 'correct' | 'wrong' | 'dim'

function optionState(feedback: Feedback | null, option: string, correct: string): OptState {
  if (!feedback) return 'idle'
  if (option === correct) return 'correct'
  if (option === feedback.given) return 'wrong'
  return 'dim'
}

export function OptionButton({
  index,
  label,
  state,
  onClick,
  className = '',
}: {
  index: number
  label: string
  state: OptState
  onClick: () => void
  className?: string
}) {
  const stateCls =
    state === 'correct'
      ? '!border-emerald-400 !bg-emerald-500/20 !text-emerald-100'
      : state === 'wrong'
        ? '!border-rose-500 !bg-rose-500/20 !text-rose-100'
        : state === 'dim'
          ? 'opacity-40'
          : ''
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={state !== 'idle'}
      className={`flex items-center gap-3 rounded-xl border border-zinc-700 bg-zinc-900 px-4 py-3 text-left transition-all duration-150 hover:border-zinc-500 hover:bg-zinc-800 active:scale-[0.98] disabled:cursor-default ${className} ${stateCls}`}
    >
      <span className="font-mono text-xs text-zinc-500">{index + 1}</span>
      <span className="flex-1">{label}</span>
    </button>
  )
}

function FeedbackLine({ feedback, question }: { feedback: Feedback; question: Question }) {
  const w = question.word
  return (
    <div
      className={`mt-5 rounded-xl border px-4 py-3 animate-fade-in ${
        feedback.correct ? 'border-emerald-500/40 bg-emerald-500/10' : 'border-rose-500/40 bg-rose-500/10'
      }`}
    >
      {feedback.correct ? (
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <span className="font-semibold text-emerald-300">Dobrze! +{feedback.points}</span>
          {feedback.bonus && <span className="text-amber-300">Seria! +2 s</span>}
          {feedback.note && <span className="text-sm text-amber-200">{feedback.note}</span>}
        </div>
      ) : (
        <div className="space-y-1">
          <div className="font-semibold text-rose-300">
            {feedback.given ? 'Źle.' : 'Bez odpowiedzi.'} Poprawnie:{' '}
            <GermanWord german={w.german} article={w.article} className="text-zinc-100" /> — {w.polish}
          </div>
          {w.exampleSentence && <div className="text-sm italic text-zinc-400">„{w.exampleSentence}”</div>}
          <div className="text-xs text-zinc-500">
            <Kbd>Enter</Kbd> dalej
          </div>
        </div>
      )}
    </div>
  )
}

function GameOver({
  reason,
  rank,
  score,
  bestStreak,
  correct,
  mistakes,
  highScores,
  onRestart,
  onExit,
}: {
  reason: 'time' | 'lives'
  rank: number
  score: number
  bestStreak: number
  correct: number
  mistakes: Mistake[]
  highScores: HighScore[]
  onRestart: () => void
  onExit: () => void
}) {
  const uniqueMistakes = [...new Map(mistakes.map((m) => [m.word.key, m])).values()]
  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-5 animate-fade-in">
      <div className="text-center">
        <div className="text-sm uppercase tracking-wide text-zinc-500">
          {reason === 'time' ? 'Koniec czasu' : 'Koniec żyć'}
        </div>
        <div className="my-2 font-mono text-6xl font-bold tabular-nums animate-pop">{score}</div>
        {rank >= 0 && <div className="font-semibold text-amber-300">Nowy wynik w top 5: miejsce {rank + 1}!</div>}
        <div className="mt-2 text-sm text-zinc-400">
          Poprawne: {correct} · Najdłuższa seria: {bestStreak} · Błędy: {mistakes.length}
        </div>
      </div>

      {uniqueMistakes.length > 0 && (
        <Panel>
          <h3 className="mb-3 font-semibold">Do powtórki</h3>
          <ul className="space-y-2">
            {uniqueMistakes.map((m) => (
              <li key={m.word.key} className="flex flex-wrap items-baseline justify-between gap-2 text-sm">
                <GermanWord german={m.word.german} article={m.word.article} className="font-medium" />
                <span className="text-zinc-400">{m.word.polish}</span>
                <span className="w-full text-xs text-zinc-500">
                  {TYPE_LABEL[m.type]} · twoja odpowiedź: {m.given ? `„${m.given}”` : 'brak'}
                </span>
              </li>
            ))}
          </ul>
        </Panel>
      )}

      <HighScoreTable scores={highScores} highlight={rank} />

      <div className="flex justify-center gap-3">
        <Button variant="primary" onClick={onRestart}>
          Zagraj ponownie <span className="ml-1 opacity-70">↵</span>
        </Button>
        <Button onClick={onExit}>Menu</Button>
      </div>
    </div>
  )
}

export function HighScoreTable({ scores, highlight = -1 }: { scores: HighScore[]; highlight?: number }) {
  return (
    <Panel>
      <h3 className="mb-3 font-semibold">Najlepsze wyniki · Survival Arena</h3>
      {scores.length === 0 ? (
        <p className="text-sm text-zinc-500">Brak wyników. Zagraj pierwszą rundę.</p>
      ) : (
        <ol className="space-y-1.5">
          {scores.map((s, i) => (
            <li
              key={`${s.date}-${i}`}
              className={`flex items-baseline gap-3 rounded-lg px-2 py-1 text-sm ${i === highlight ? 'bg-amber-400/15 text-amber-200' : ''}`}
            >
              <span className="w-5 font-mono text-zinc-500">{i + 1}.</span>
              <span className="w-14 font-mono font-bold tabular-nums">{s.score}</span>
              <span className="flex-1 truncate text-zinc-400">{s.scope}</span>
              <span className="text-xs text-zinc-500">seria {s.bestStreak}</span>
              <span className="text-xs text-zinc-600">{new Date(s.date).toLocaleDateString('pl-PL')}</span>
            </li>
          ))}
        </ol>
      )}
    </Panel>
  )
}
