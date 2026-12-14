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
import { ARTICLE_GENDER, BackLink, Button, CheckIcon, CrossIcon, Eyebrow, GermanWord, Kbd, Lives, Panel, TimerBar } from './ui'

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
  article: 'Który rodzajnik?',
  'de-pl': 'Co to znaczy?',
  'pl-de': 'Wpisz po niemiecku',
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
  const [questionNo, setQuestionNo] = useState(0)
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
    setQuestionNo((n) => n + 1)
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
    <div className="mx-auto flex max-w-xl flex-col gap-5">
      <div className="flex items-center justify-between gap-4">
        <BackLink onClick={onExit} label="Menu" />
        <span className="truncate text-sm text-ink-soft">{scopeLabel}</span>
      </div>

      <TimerBar remainingMs={timer.remaining} totalMs={GAME_SECONDS * 1000} />

      <div className="flex items-center justify-between">
        <Lives lives={lives} max={START_LIVES} />
        <div className="flex items-center gap-3">
          <span
            key={multiplier}
            title={`Mnożnik rośnie o 1 co ${STREAK_STEP} dobre odpowiedzi z rzędu`}
            className={`tnum animate-pop rounded-full px-2.5 py-0.5 text-sm font-semibold ${
              multiplier > 1 ? 'bg-accent text-white' : 'bg-ink/5 text-ink-soft'
            }`}
          >
            ×{multiplier}
          </span>
          <span key={score} className="tnum animate-pop text-3xl font-semibold tracking-tight" aria-label={`Wynik ${score}`}>
            {score}
          </span>
        </div>
      </div>

      <Panel key={questionNo} className={`animate-enter ${feedback && !feedback.correct ? '!animate-nudge' : ''}`}>
        <Eyebrow>{TYPE_LABEL[question.type]}</Eyebrow>

        {question.type === 'article' && (
          <>
            <div className="mt-3 text-[40px] leading-tight font-semibold tracking-[-0.02em]">{w.german}</div>
            <div className="mb-6 min-h-6 text-[17px] text-ink-soft">{showHints ? w.polish : ''}</div>
            <div className="grid grid-cols-3 gap-3">
              {question.options.map((a, i) => (
                <OptionButton
                  key={a}
                  index={i}
                  label={a}
                  sub={ARTICLE_GENDER[a]}
                  center
                  state={optionState(feedback, a, question.correct)}
                  onClick={() => answer(a)}
                />
              ))}
            </div>
          </>
        )}

        {question.type === 'de-pl' && (
          <>
            <GermanWord german={w.german} article={w.article} className="mt-3 text-[40px] leading-tight font-semibold tracking-[-0.02em]" />
            <div className="mb-6 min-h-6 text-[15px] text-ink-soft">{showHints && w.plural ? `l.mn. ${w.plural}` : ''}</div>
            <div className="grid gap-2.5 sm:grid-cols-2">
              {question.options.map((o, i) => (
                <OptionButton key={o} index={i} label={o} state={optionState(feedback, o, question.correct)} onClick={() => answer(o)} />
              ))}
            </div>
          </>
        )}

        {question.type === 'pl-de' && (
          <form onSubmit={onSubmit}>
            <div className="mt-3 text-[34px] leading-tight font-semibold tracking-[-0.02em]">{w.polish}</div>
            <div className="mb-6 text-[15px] text-ink-soft">
              {w.article ? 'Rzeczownik: wpisz z rodzajnikiem.' : `Kategoria: ${w.category}.`}
              {showHints && ` Zaczyna się na „${w.german.charAt(0)}”, ${w.german.length} znaków.`}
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
                aria-label="Odpowiedź po niemiecku"
                placeholder={w.article ? 'np. der …' : 'Po niemiecku…'}
                className="h-14 min-w-0 flex-1 rounded-2xl border border-line bg-mist/60 px-4 text-[19px] outline-none transition-colors placeholder:text-ink-faint focus:border-ink/40 focus:bg-paper disabled:opacity-60"
              />
              <Button type="submit" variant="primary" className="h-14 shrink-0 rounded-2xl px-6" disabled={!!feedback || !typed.trim()}>
                Sprawdź
              </Button>
            </div>
            <div className="mt-1 flex items-center justify-between gap-3">
              <span className="text-sm text-ink-soft">Wielkość liter nie ma znaczenia.</span>
              <Button variant="quiet" className="shrink-0 px-3" disabled={!!feedback} onClick={() => answer('')}>
                Nie wiem
              </Button>
            </div>
          </form>
        )}

        {feedback && <FeedbackLine feedback={feedback} question={question} />}
      </Panel>

      <p className="text-center text-sm text-ink-soft pointer-coarse:hidden">
        {feedback ? (
          <>
            <Kbd>Enter</Kbd> dalej
          </>
        ) : question.type === 'pl-de' ? (
          <>
            <Kbd>Enter</Kbd> sprawdź
          </>
        ) : (
          <>
            <Kbd>1</Kbd>–<Kbd>{question.options.length}</Kbd> wybór
          </>
        )}
      </p>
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

/** Opcja odpowiedzi. Ocena: akcent + ✓ dla poprawnej, grafit + ✗ dla błędnej, nie czerwień/zieleń. */
export function OptionButton({
  index,
  label,
  sub,
  state,
  onClick,
  center = false,
}: {
  index: number
  label: string
  sub?: string
  state: OptState
  onClick: () => void
  center?: boolean
}) {
  const stateCls = {
    idle: 'border-line bg-paper hover:border-ink/30',
    correct: 'border-accent bg-accent text-white',
    wrong: 'border-ink bg-paper text-ink',
    dim: 'border-line bg-paper opacity-40',
  }[state]
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={state !== 'idle'}
      className={`relative flex min-h-14 items-center gap-3 rounded-2xl border px-4 py-3 text-left text-[17px] transition-[transform,background-color,border-color,opacity] duration-200 active:scale-[0.98] disabled:cursor-default ${
        center ? 'flex-col justify-center gap-0 text-center' : ''
      } ${stateCls}`}
    >
      {!center && (
        <span className={`tnum w-4 text-sm ${state === 'correct' ? 'text-white/80' : 'text-ink-soft'}`}>{index + 1}</span>
      )}
      <span className={`${center ? 'text-[22px] font-semibold' : 'flex-1'} ${state === 'wrong' ? 'line-through decoration-2' : ''}`}>
        {label}
      </span>
      {sub && <span className={`text-[13px] ${state === 'correct' ? 'text-white/80' : 'text-ink-soft'}`}>{sub}</span>}
      {state === 'correct' && <CheckIcon className={`h-5 w-5 animate-pop ${center ? 'absolute top-2 right-2' : ''}`} />}
      {state === 'wrong' && <CrossIcon className={`h-5 w-5 animate-pop ${center ? 'absolute top-2 right-2' : ''}`} />}
    </button>
  )
}

function FeedbackLine({ feedback, question }: { feedback: Feedback; question: Question }) {
  const w = question.word
  if (feedback.correct) {
    return (
      <div className="mt-5 flex animate-enter flex-wrap items-center gap-x-3 gap-y-1 text-[17px]">
        <span className="inline-flex items-center gap-1.5 font-semibold text-accent">
          <CheckIcon /> Dobrze
        </span>
        <span className="tnum font-semibold text-accent">+{feedback.points}</span>
        {feedback.bonus && <span className="font-medium">Seria · +2 s</span>}
        {feedback.note && <span className="w-full text-[15px] text-ink-soft">{feedback.note}</span>}
      </div>
    )
  }
  return (
    <div className="mt-5 animate-enter border-t border-line pt-4">
      <div className="flex items-start gap-2 text-[17px]">
        <CrossIcon className="mt-0.5 h-5 w-5 shrink-0" />
        <div>
          <span className="text-ink-soft">{feedback.given ? 'Poprawnie: ' : 'Odpowiedź: '}</span>
          <GermanWord german={w.german} article={w.article} className="font-semibold" />
          <span className="text-ink-soft"> · {w.polish}</span>
          {w.exampleSentence && <div className="mt-1 text-[15px] text-ink-soft">„{w.exampleSentence}”</div>}
        </div>
      </div>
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
    <div className="mx-auto flex max-w-xl animate-enter flex-col gap-8">
      <div className="pt-6 text-center">
        <Eyebrow>{reason === 'time' ? 'Koniec czasu' : 'Koniec żyć'}</Eyebrow>
        <div className="tnum mt-2 animate-pop text-7xl font-semibold tracking-[-0.03em]">{score}</div>
        {rank >= 0 && <div className="mt-2 font-semibold text-accent">Nowy rekord · miejsce {rank + 1}</div>}
        <div className="mx-auto mt-6 grid max-w-sm grid-cols-3 divide-x divide-line">
          {[
            ['Dobre', correct],
            ['Seria', bestStreak],
            ['Błędy', mistakes.length],
          ].map(([k, v]) => (
            <div key={k}>
              <div className="tnum text-2xl font-semibold">{v}</div>
              <div className="text-sm text-ink-soft">{k}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="flex justify-center gap-3">
        <Button variant="primary" className="min-h-12 px-8" onClick={onRestart}>
          Zagraj jeszcze raz
        </Button>
        <Button className="min-h-12" onClick={onExit}>
          Menu
        </Button>
      </div>

      {uniqueMistakes.length > 0 && (
        <section>
          <Eyebrow className="mb-2 px-5">Do powtórki</Eyebrow>
          <ul className="stagger divide-y divide-line overflow-hidden rounded-3xl bg-paper">
            {uniqueMistakes.map((m) => (
              <li key={m.word.key} className="px-5 py-3">
                <div className="flex items-baseline justify-between gap-3">
                  <GermanWord german={m.word.german} article={m.word.article} className="text-[17px] font-semibold" />
                  <span className="text-right text-ink-soft">{m.word.polish}</span>
                </div>
                <div className="text-sm text-ink-soft">Twoja odpowiedź: {m.given ? `„${m.given}”` : 'brak'}</div>
              </li>
            ))}
          </ul>
        </section>
      )}

      {highScores.length > 0 && (
        <section>
          <Eyebrow className="mb-2 px-5">Najlepsze wyniki</Eyebrow>
          <ol className="divide-y divide-line overflow-hidden rounded-3xl bg-paper">
            {highScores.map((s, i) => (
              <li key={`${s.date}-${i}`} className="flex min-h-12 items-center gap-4 px-5 py-2.5 text-[15px]">
                <span className="tnum w-5 text-center text-ink-soft">{i + 1}</span>
                <span className={`tnum w-14 font-semibold ${i === rank ? 'text-accent' : ''}`}>{s.score}</span>
                <span className="min-w-0 flex-1 truncate text-ink-soft">{s.scope}</span>
              </li>
            ))}
          </ol>
        </section>
      )}
    </div>
  )
}
