import { useCallback, useEffect, useRef, useState } from 'react'
import { CLOZE_ROUND, hasCloze, nextCloze, type ClozeQuestion } from '../lib/cloze'
import type { PoolWord } from '../types'
import { OptionButton } from './SurvivalArena'
import { BackLink, Button, CheckIcon, CrossIcon, Eyebrow, GermanWord, Kbd, Panel } from './ui'

interface Props {
  pool: PoolWord[]
  allWords: PoolWord[]
  scopeLabel: string
  showHints: boolean
  onAnswer: (key: string, correct: boolean) => void
  onExit: () => void
}

/** Zdanie z luką: bez limitu czasu i bez żyć. Runda to do 10 zdań z przykładów w bazie słów. */
export function ClozeMode(props: Props) {
  const [round, setRound] = useState(0)
  return <ClozeRound key={round} {...props} onRestart={() => setRound((r) => r + 1)} />
}

function ClozeRound({ pool, allWords, scopeLabel, showHints, onAnswer, onExit, onRestart }: Props & { onRestart: () => void }) {
  const usedRef = useRef(new Set<string>())
  const [planned] = useState(() => Math.min(CLOZE_ROUND, pool.filter(hasCloze).length))
  const draw = useCallback((): ClozeQuestion | null => {
    const q = nextCloze(pool, allWords, usedRef.current)
    if (q) usedRef.current.add(q.word.key)
    return q
  }, [pool, allWords])

  const [question, setQuestion] = useState<ClozeQuestion | null>(() => draw())
  const [index, setIndex] = useState(0)
  const [picked, setPicked] = useState<PoolWord | null>(null)
  const [wrong, setWrong] = useState<PoolWord[]>([])
  const [correct, setCorrect] = useState(0)
  const [done, setDone] = useState(question === null)

  const answer = useCallback(
    (opt: PoolWord) => {
      if (!question || picked) return
      const ok = opt.key === question.word.key
      onAnswer(question.word.key, ok)
      setPicked(opt)
      if (ok) setCorrect((c) => c + 1)
      else setWrong((w) => [...w, question.word])
    },
    [question, picked, onAnswer],
  )

  const next = useCallback(() => {
    if (!picked) return
    const q = index + 1 < planned ? draw() : null
    if (!q) {
      setDone(true)
      return
    }
    setQuestion(q)
    setIndex((i) => i + 1)
    setPicked(null)
  }, [picked, index, planned, draw])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') return onExit()
      if (e.repeat) return
      if (done) {
        if (e.key === 'Enter') onRestart()
        return
      }
      if (picked) {
        if (e.key === 'Enter') next()
      } else if (question && /^[1-4]$/.test(e.key)) {
        const opt = question.options[Number(e.key) - 1]
        if (opt) answer(opt)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [done, picked, question, answer, next, onExit, onRestart])

  const total = index + (picked ? 1 : 0)

  if (done) {
    return (
      <div className="mx-auto flex max-w-xl animate-enter flex-col gap-8">
        <div className="pt-6 text-center">
          <Eyebrow>{question === null && total === 0 ? 'Brak zdań' : 'Koniec rundy'}</Eyebrow>
          <div className="tnum mt-2 animate-pop text-7xl font-semibold tracking-[-0.03em]">
            {correct}/{total}
          </div>
          {total === 0 ? (
            <p className="mt-2 text-ink-soft">Ten zakres nie ma słów ze zdaniami. Wybierz inny rozdział.</p>
          ) : (
            <p className={`mt-2 font-semibold ${wrong.length === 0 ? 'text-accent' : 'text-ink-soft'}`}>
              {wrong.length === 0 ? 'Bez błędów' : `Błędy: ${wrong.length}`}
            </p>
          )}
        </div>
        <div className="flex justify-center gap-3">
          {total > 0 && (
            <Button variant="primary" className="min-h-12 px-8" onClick={onRestart}>
              Jeszcze raz
            </Button>
          )}
          <Button className="min-h-12" onClick={onExit}>
            Menu
          </Button>
        </div>
        {wrong.length > 0 && (
          <section>
            <Eyebrow className="mb-2 px-5">Do powtórki</Eyebrow>
            <ul className="stagger divide-y divide-line overflow-hidden rounded-3xl bg-paper">
              {wrong.map((w) => (
                <li key={w.key} className="px-5 py-3">
                  <div className="flex items-baseline justify-between gap-3">
                    <GermanWord german={w.german} article={w.article} className="text-[17px] font-semibold" />
                    <span className="text-right text-ink-soft">{w.polish}</span>
                  </div>
                  {w.exampleSentence && <div className="text-sm text-ink-soft">„{w.exampleSentence}”</div>}
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    )
  }

  const q = question!
  const ok = picked?.key === q.word.key

  return (
    <div className="mx-auto flex max-w-xl flex-col gap-5">
      <div className="flex items-center justify-between gap-4">
        <BackLink onClick={onExit} label="Menu" />
        <span className="tnum text-sm text-ink-soft">
          {index + 1} z {planned}
        </span>
      </div>

      <Panel key={index} className={`animate-enter ${picked && !ok ? '!animate-nudge' : ''}`}>
        <Eyebrow>Uzupełnij zdanie</Eyebrow>
        <p className="mt-3 text-[28px] leading-snug font-semibold tracking-[-0.01em]">
          {q.before}
          <span
            className={`inline-block min-w-[4.5ch] px-1 border-b-[3px] text-center align-baseline transition-colors duration-200 ${
              picked ? (ok ? 'border-accent text-accent' : 'border-ink text-ink') : 'border-ink/30 text-transparent'
            }`}
          >
            {picked ? q.written : '_'.repeat(Math.max(3, Math.min(q.written.length, 8)))}
          </span>
          {q.after}
        </p>
        <p className="mt-2 mb-6 min-h-6 text-[17px] text-ink-soft">
          {showHints ? `Brakujące słowo: ${q.word.polish}` : ''}
        </p>

        <div className="grid gap-2.5 sm:grid-cols-2">
          {q.options.map((o, i) => (
            <OptionButton
              key={o.key}
              index={i}
              label={o.german}
              state={!picked ? 'idle' : o.key === q.word.key ? 'correct' : o.key === picked.key ? 'wrong' : 'dim'}
              onClick={() => answer(o)}
            />
          ))}
        </div>

        {picked && (
          <div className="mt-5 animate-enter border-t border-line pt-4">
            <div className={`flex items-center gap-1.5 text-[17px] font-semibold ${ok ? 'text-accent' : ''}`}>
              {ok ? <CheckIcon /> : <CrossIcon />}
              {ok ? 'Dobrze' : 'Nie tym razem'}
            </div>
            <p className="mt-1 text-[15px] text-ink-soft">
              <GermanWord german={q.word.german} article={q.word.article} className="font-semibold text-ink" /> · {q.word.polish}
              {q.word.plural && ` · l.mn. ${q.word.plural}`}
            </p>
            <div className="mt-4 flex items-center justify-end gap-3">
              <span className="text-sm text-ink-soft pointer-coarse:hidden">
                <Kbd>Enter</Kbd>
              </span>
              <Button variant="primary" onClick={next}>
                {index + 1 >= planned ? 'Podsumowanie' : 'Dalej'}
              </Button>
            </div>
          </div>
        )}
      </Panel>

      {!picked && (
        <p className="text-center text-sm text-ink-soft pointer-coarse:hidden">
          <Kbd>1</Kbd>–<Kbd>{q.options.length}</Kbd> wybór
        </p>
      )}
      <p className="text-center text-sm text-ink-soft">{scopeLabel}</p>
    </div>
  )
}
