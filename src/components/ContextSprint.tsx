import { useCallback, useEffect, useMemo, useState } from 'react'
import { useCountdown } from '../hooks/useCountdown'
import { plural } from '../lib/plural'
import { shuffle } from '../lib/random'
import type { ChapterDeck, StoryScene, StoryStep } from '../types'
import { OptionButton } from './SurvivalArena'
import { Button, Kbd, Panel, TimerBar } from './ui'

export const STEP_SECONDS = 15

interface Props {
  scenes: { deck: ChapterDeck; scene: StoryScene }[]
  scopeLabel: string
  showHints: boolean
  onExit: () => void
}

/** Wybór scenki, potem rozgrywka krok po kroku. */
export function ContextSprint({ scenes, scopeLabel, showHints, onExit }: Props) {
  const [selected, setSelected] = useState<{ scene: StoryScene; run: number } | null>(null)

  useEffect(() => {
    if (selected) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onExit()
      const n = Number(e.key)
      if (n >= 1 && n <= 9 && scenes[n - 1]) setSelected({ scene: scenes[n - 1].scene, run: 0 })
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [selected, scenes, onExit])

  if (selected) {
    const idx = scenes.findIndex((s) => s.scene.id === selected.scene.id)
    const next = scenes[idx + 1]?.scene
    return (
      <ScenePlayer
        key={`${selected.scene.id}-${selected.run}`}
        scene={selected.scene}
        showHints={showHints}
        onBack={() => setSelected(null)}
        onReplay={() => setSelected({ scene: selected.scene, run: selected.run + 1 })}
        onNext={next ? () => setSelected({ scene: next, run: 0 }) : undefined}
      />
    )
  }

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-5 animate-fade-in">
      <div className="flex items-center justify-between">
        <button onClick={onExit} className="text-sm text-zinc-400 hover:text-zinc-200">
          ← Menu <Kbd>Esc</Kbd>
        </button>
        <span className="text-xs text-zinc-500">{scopeLabel}</span>
      </div>
      <div>
        <h2 className="text-2xl font-semibold">Context Sprint</h2>
        <p className="text-sm text-zinc-400">
          Krótkie dialogi krok po kroku. {STEP_SECONDS} s na każdą odpowiedź, po każdej krótkie wyjaśnienie reguły.
        </p>
      </div>
      {scenes.length === 0 ? (
        <Panel>
          <p className="text-zinc-400">Ten zakres nie ma jeszcze scenek. Wybierz inny rozdział albo zaimportuj zestaw ze scenkami.</p>
        </Panel>
      ) : (
        <ul className="grid gap-3">
          {scenes.map(({ deck, scene }, i) => (
            <li key={`${deck.id}-${scene.id}`}>
              <button
                onClick={() => setSelected({ scene, run: 0 })}
                className="flex w-full items-start gap-4 rounded-xl border border-zinc-800 bg-zinc-900/60 p-4 text-left transition-colors hover:border-zinc-600 hover:bg-zinc-800/60"
              >
                <span className="font-mono text-sm text-zinc-500">{i < 9 ? i + 1 : '·'}</span>
                <span className="flex-1">
                  <span className="block font-medium">{scene.title}</span>
                  <span className="block text-sm text-zinc-400">{scene.settingDescription}</span>
                  <span className="mt-1 block text-xs text-zinc-500">
                    {deck.order}. {deck.title} · {plural(scene.steps.length, 'krok', 'kroki', 'kroków')}
                  </span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

interface StepResult {
  step: StoryStep
  given: string | null // null = minął czas
  correct: boolean
}

type Phase = 'intro' | 'question' | 'feedback' | 'summary'

function ScenePlayer({
  scene,
  showHints,
  onBack,
  onReplay,
  onNext,
}: {
  scene: StoryScene
  showHints: boolean
  onBack: () => void
  onReplay: () => void
  onNext?: () => void
}) {
  const [phase, setPhase] = useState<Phase>('intro')
  const [stepIdx, setStepIdx] = useState(0)
  const [results, setResults] = useState<StepResult[]>([])
  const [hintOpen, setHintOpen] = useState(showHints)
  const step = scene.steps[stepIdx]
  // Opcje tasowane raz na krok, żeby poprawna nie była zawsze pierwsza.
  const options = useMemo(() => shuffle(step.options), [step])

  const submit = useCallback(
    (given: string | null) => {
      if (phase !== 'question') return
      setResults((r) => [...r, { step, given, correct: given === step.correctOption }])
      setPhase('feedback')
    },
    [phase, step],
  )

  const timer = useCountdown(STEP_SECONDS * 1000, phase === 'question', () => submit(null))

  const start = useCallback(() => {
    timer.reset(STEP_SECONDS * 1000)
    setHintOpen(showHints)
    setPhase('question')
  }, [timer, showHints])

  const next = useCallback(() => {
    if (stepIdx + 1 >= scene.steps.length) {
      setPhase('summary')
      return
    }
    setStepIdx((i) => i + 1)
    start()
  }, [stepIdx, scene.steps.length, start])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') return onBack()
      if (e.repeat) return
      if (phase === 'intro' && e.key === 'Enter') start()
      else if (phase === 'question' && /^[1-4]$/.test(e.key)) {
        const opt = options[Number(e.key) - 1]
        if (opt) submit(opt)
      } else if (phase === 'question' && e.key.toLowerCase() === 'h') setHintOpen((h) => !h)
      else if (phase === 'feedback' && e.key === 'Enter') next()
      else if (phase === 'summary' && e.key === 'Enter') (onNext ?? onReplay)()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [phase, options, submit, start, next, onBack, onNext, onReplay])

  const last = results[results.length - 1]

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-5 animate-fade-in">
      <div className="flex items-center justify-between">
        <button onClick={onBack} className="text-sm text-zinc-400 hover:text-zinc-200">
          ← Scenki <Kbd>Esc</Kbd>
        </button>
        <span className="text-xs text-zinc-500">
          {scene.title}
          {phase !== 'intro' && phase !== 'summary' && ` · krok ${stepIdx + 1}/${scene.steps.length}`}
        </span>
      </div>

      {phase === 'intro' && (
        <Panel className="text-center">
          <h2 className="mb-2 text-2xl font-semibold">{scene.title}</h2>
          <p className="mb-6 text-zinc-300">{scene.settingDescription}</p>
          <Button variant="primary" onClick={start}>
            Start <span className="ml-1 opacity-70">↵</span>
          </Button>
        </Panel>
      )}

      {(phase === 'question' || phase === 'feedback') && (
        <>
          <TimerBar remainingMs={timer.remaining} totalMs={STEP_SECONDS * 1000} />
          <Panel className={phase === 'feedback' && last && !last.correct ? 'animate-shake' : ''}>
            <div key={stepIdx} className="animate-fade-in">
              <div className="mb-1 text-2xl font-semibold leading-snug">„{step.promptGerman}”</div>
              {hintOpen ? (
                <div className="mb-5 text-zinc-400">{step.promptPolishHint}</div>
              ) : (
                <button onClick={() => setHintOpen(true)} className="mb-5 text-sm text-zinc-500 hover:text-zinc-300">
                  Pokaż tłumaczenie <Kbd>H</Kbd>
                </button>
              )}
              <div className="grid gap-3">
                {options.map((o, i) => (
                  <OptionButton
                    key={o}
                    index={i}
                    label={o}
                    state={
                      phase === 'question'
                        ? 'idle'
                        : o === step.correctOption
                          ? 'correct'
                          : o === last?.given
                            ? 'wrong'
                            : 'dim'
                    }
                    onClick={() => submit(o)}
                  />
                ))}
              </div>
            </div>

            {phase === 'feedback' && last && (
              <div
                className={`mt-5 rounded-xl border px-4 py-3 animate-fade-in ${
                  last.correct ? 'border-emerald-500/40 bg-emerald-500/10' : 'border-rose-500/40 bg-rose-500/10'
                }`}
              >
                <div className={`mb-1 font-semibold ${last.correct ? 'text-emerald-300' : 'text-rose-300'}`}>
                  {last.correct ? 'Dobrze!' : last.given === null ? 'Czas minął.' : 'Niestety nie.'}
                  {!last.correct && <span className="font-normal text-zinc-200"> Poprawnie: „{step.correctOption}”</span>}
                </div>
                <p className="text-sm text-zinc-300">{step.explanation}</p>
                <div className="mt-3 flex justify-end">
                  <Button variant="primary" onClick={next}>
                    {stepIdx + 1 >= scene.steps.length ? 'Podsumowanie' : 'Dalej'} <span className="ml-1 opacity-70">↵</span>
                  </Button>
                </div>
              </div>
            )}
          </Panel>
          {phase === 'question' && (
            <p className="text-center text-xs text-zinc-500">
              <Kbd>1</Kbd>–<Kbd>{options.length}</Kbd> wybór · <Kbd>H</Kbd> tłumaczenie
            </p>
          )}
        </>
      )}

      {phase === 'summary' && (
        <SceneSummary results={results} onReplay={onReplay} onNext={onNext} onBack={onBack} />
      )}
    </div>
  )
}

function SceneSummary({
  results,
  onReplay,
  onNext,
  onBack,
}: {
  results: StepResult[]
  onReplay: () => void
  onNext?: () => void
  onBack: () => void
}) {
  const mistakes = results.filter((r) => !r.correct)
  const good = results.length - mistakes.length
  return (
    <div className="flex flex-col gap-5">
      <div className="text-center">
        <div className="text-sm uppercase tracking-wide text-zinc-500">Podsumowanie</div>
        <div className="my-2 font-mono text-5xl font-bold animate-pop">
          {good}/{results.length}
        </div>
        <div className="text-zinc-400">{mistakes.length === 0 ? 'Bez błędów. Świetnie!' : `Błędy: ${mistakes.length}`}</div>
      </div>
      {mistakes.length > 0 && (
        <Panel>
          <h3 className="mb-3 font-semibold">Twoje błędy</h3>
          <ul className="space-y-4">
            {mistakes.map((m, i) => (
              <li key={i} className="text-sm">
                <div className="font-medium">„{m.step.promptGerman}”</div>
                <div className="text-zinc-500">{m.step.promptPolishHint}</div>
                <div className="mt-1 text-rose-300">Twoja odpowiedź: {m.given === null ? 'brak (czas minął)' : `„${m.given}”`}</div>
                <div className="text-emerald-300">Poprawnie: „{m.step.correctOption}”</div>
                <div className="mt-1 text-zinc-300">{m.step.explanation}</div>
              </li>
            ))}
          </ul>
        </Panel>
      )}
      <div className="flex flex-wrap justify-center gap-3">
        {onNext && (
          <Button variant="primary" onClick={onNext}>
            Następna scenka <span className="ml-1 opacity-70">↵</span>
          </Button>
        )}
        <Button variant={onNext ? 'ghost' : 'primary'} onClick={onReplay}>
          Powtórz scenkę {!onNext && <span className="ml-1 opacity-70">↵</span>}
        </Button>
        <Button onClick={onBack}>Lista scenek</Button>
      </div>
    </div>
  )
}
