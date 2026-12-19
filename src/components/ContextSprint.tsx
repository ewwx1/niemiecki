import { useCallback, useEffect, useMemo, useState } from 'react'
import { useCountdown } from '../hooks/useCountdown'
import { plural } from '../lib/plural'
import { shuffle } from '../lib/random'
import type { ChapterDeck, StoryScene, StoryStep } from '../types'
import { OptionButton } from './SurvivalArena'
import { BackLink, Button, CheckIcon, Chevron, CrossIcon, Eyebrow, Kbd, Panel, TimerBar } from './ui'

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
    <div className="mx-auto flex max-w-xl animate-enter flex-col gap-6">
      <div className="flex items-center justify-between gap-4">
        <BackLink onClick={onExit} label="Menü" />
        <span className="truncate text-sm text-ink-soft">{scopeLabel}</span>
      </div>
      <div className="px-1">
        <h1 className="text-[34px] leading-tight font-semibold tracking-[-0.02em]">Szenen</h1>
        <p className="mt-1 text-[17px] text-ink-soft">
          Kurze Dialoge. {STEP_SECONDS} Sekunden pro Antwort, danach eine kurze Erklärung.
        </p>
      </div>
      {scenes.length === 0 ? (
        <Panel>
          <p className="text-ink-soft">Dieser Bereich hat keine Szenen. Wähle ein anderes Kapitel oder importiere ein Set mit Szenen.</p>
        </Panel>
      ) : (
        <ul className="stagger divide-y divide-line overflow-hidden rounded-3xl bg-paper shadow-[0_1px_2px_rgb(0_0_0/0.04)]">
          {scenes.map(({ deck, scene }, i) => (
            <li key={`${deck.id}-${scene.id}`}>
              <button
                onClick={() => setSelected({ scene, run: 0 })}
                className="flex min-h-16 w-full items-center gap-4 px-5 py-4 text-left transition-colors hover:bg-mist/60 active:bg-mist"
              >
                <span className="tnum w-5 text-center text-[15px] font-semibold text-ink-soft">{i < 9 ? i + 1 : ''}</span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[17px] font-medium">{scene.title}</span>
                  <span className="block text-[15px] text-ink-soft">{scene.settingDescription}</span>
                  <span className="mt-0.5 block text-sm text-ink-soft">
                    Kapitel {deck.order} · {plural(scene.steps.length, 'Schritt', 'Schritte')}
                  </span>
                </span>
                <Chevron />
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
    <div className="mx-auto flex max-w-xl flex-col gap-5">
      <div className="flex items-center justify-between gap-4">
        <BackLink onClick={onBack} label="Szenen" />
        {phase !== 'intro' && phase !== 'summary' && (
          <span className="tnum text-sm text-ink-soft">
            Schritt {stepIdx + 1} von {scene.steps.length}
          </span>
        )}
      </div>

      {phase === 'intro' && (
        <Panel className="animate-enter px-8 py-12 text-center">
          <Eyebrow>Szene</Eyebrow>
          <h1 className="mt-2 text-[34px] leading-tight font-semibold tracking-[-0.02em] text-balance">{scene.title}</h1>
          <p className="mx-auto mt-3 max-w-md text-[17px] text-ink-soft">{scene.settingDescription}</p>
          <Button variant="primary" className="mt-8 min-h-12 px-9 text-base" onClick={start}>
            Start
          </Button>
          <p className="mt-3 text-sm text-ink-soft pointer-coarse:hidden">
            <Kbd>Enter</Kbd>
          </p>
        </Panel>
      )}

      {(phase === 'question' || phase === 'feedback') && (
        <>
          <TimerBar remainingMs={timer.remaining} totalMs={STEP_SECONDS * 1000} />
          <Panel key={stepIdx} className={`animate-enter ${phase === 'feedback' && last && !last.correct ? '!animate-nudge' : ''}`}>
            <div className="text-[26px] leading-snug font-semibold tracking-[-0.01em]">„{step.promptTarget}”</div>
            {hintOpen ? (
              <div className="mt-1 mb-6 text-[17px] text-ink-soft">{step.promptNativeHint}</div>
            ) : (
              <Button variant="quiet" className="mb-4 -ml-3 px-3" onClick={() => setHintOpen(true)}>
                Übersetzung zeigen <span className="pointer-coarse:hidden"><Kbd>H</Kbd></span>
              </Button>
            )}
            <div className="grid gap-2.5">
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

            {phase === 'feedback' && last && (
              <div className="mt-5 animate-enter border-t border-line pt-4">
                <div className={`flex items-center gap-1.5 text-[17px] font-semibold ${last.correct ? 'text-accent' : ''}`}>
                  {last.correct ? <CheckIcon /> : <CrossIcon />}
                  {last.correct ? 'Richtig' : last.given === null ? 'Zeit abgelaufen' : 'Diesmal nicht'}
                </div>
                <p className="mt-1 text-[15px] leading-relaxed text-ink-soft">{step.explanation}</p>
                <div className="mt-4 flex items-center justify-end gap-3">
                  <span className="text-sm text-ink-soft pointer-coarse:hidden">
                    <Kbd>Enter</Kbd>
                  </span>
                  <Button variant="primary" onClick={next}>
                    {stepIdx + 1 >= scene.steps.length ? 'Zusammenfassung' : 'Weiter'}
                  </Button>
                </div>
              </div>
            )}
          </Panel>
          {phase === 'question' && (
            <p className="text-center text-sm text-ink-soft pointer-coarse:hidden">
              <Kbd>1</Kbd>–<Kbd>{options.length}</Kbd> Auswahl · <Kbd>H</Kbd> Übersetzung
            </p>
          )}
        </>
      )}

      {phase === 'summary' && <SceneSummary results={results} onReplay={onReplay} onNext={onNext} onBack={onBack} />}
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
    <div className="flex animate-enter flex-col gap-8">
      <div className="pt-6 text-center">
        <Eyebrow>Zusammenfassung</Eyebrow>
        <div className="tnum mt-2 animate-pop text-7xl font-semibold tracking-[-0.03em]">
          {good}/{results.length}
        </div>
        <div className={`mt-2 font-semibold ${mistakes.length === 0 ? 'text-accent' : 'text-ink-soft'}`}>
          {mistakes.length === 0 ? 'Fehlerfrei' : `Fehler: ${mistakes.length}`}
        </div>
      </div>
      <div className="flex flex-wrap justify-center gap-3">
        {onNext && (
          <Button variant="primary" className="min-h-12 px-8" onClick={onNext}>
            Nächste Szene
          </Button>
        )}
        <Button variant={onNext ? 'secondary' : 'primary'} className="min-h-12" onClick={onReplay}>
          Wiederholen
        </Button>
        <Button className="min-h-12" onClick={onBack}>
          Szenenliste
        </Button>
      </div>
      {mistakes.length > 0 && (
        <section>
          <Eyebrow className="mb-2 px-5">Deine Fehler</Eyebrow>
          <ul className="stagger divide-y divide-line overflow-hidden rounded-3xl bg-paper">
            {mistakes.map((m, i) => (
              <li key={i} className="px-5 py-4 text-[15px]">
                <div className="text-[17px] font-semibold">„{m.step.promptTarget}”</div>
                <div className="text-ink-soft">{m.step.promptNativeHint}</div>
                <div className="mt-2 flex items-start gap-1.5">
                  <CrossIcon className="mt-0.5 h-4 w-4 shrink-0" />
                  <span className="line-through decoration-1">{m.given === null ? 'keine Antwort' : m.given}</span>
                </div>
                <div className="flex items-start gap-1.5 font-medium text-accent">
                  <CheckIcon className="mt-0.5 h-4 w-4 shrink-0" />
                  {m.step.correctOption}
                </div>
                <p className="mt-2 leading-relaxed text-ink-soft">{m.step.explanation}</p>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  )
}
