import { BookOpen, Check, CheckCircle2, CircleAlert, Droplets } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { matchPath, useLocation, useNavigate } from 'react-router'
import { Button, ButtonLink } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { StatusLabel } from '../../components/ui/StatusLabel'
import { slowSinkDrain } from '../../data/issues'
import { exploreLink } from '../issues/exploreLink'
import { MaintenanceDraft } from './MaintenanceDraft'
import { PlumbingSetupOptions } from './PlumbingSetupOptions'
import { SaveGuideButton } from './SaveGuideButton'
import { readSavedNextSteps, setSavedNextStep } from './savedResult'
import { completeMaintenanceDraft, readIssueProgress, rememberAnswers, rememberChapter, rememberCheckpoint, unfinishedCheckpoint } from './issueProgress'
import type { GuideAnswers, GuideCheckpoint, GuideHistoryState } from './issueProgress'
import {
  followUpQuestions, lessons, openingOptions, outcomes, plumbingSetupNext, safetyNext, safetyOptions,
  scopeOptions, sinkDetailsNext, slowDrainPath, toggleSafetyChoice, trapGuidePath,
} from './guideContent'
import type { GuideScreen, LessonId, OutcomeId, SafetyChoice, SinkDetails } from './guideContent'
import { GuidePreparation } from './GuidePreparation'
import { GuideVideo } from './GuideVideo'

const exploreTopic = exploreLink({ q: slowSinkDrain.title })
const initialScreen: GuideScreen = { kind: 'intro' }
const firstQuestion: GuideScreen = { kind: 'question', question: 'safety' }
const trapReady: GuideScreen = { kind: 'trap-ready' }
const emptyTrail: GuideScreen[] = []

type MoveTo = (screen: GuideScreen, result?: string) => void
type QuestionContent = (typeof followUpQuestions)[keyof typeof followUpQuestions]
type LessonContent = (typeof lessons)[keyof typeof lessons]
type OldQuestionScreen = { kind: 'question'; question: 'scope' } | { kind: 'question'; question: 'opening' }
type OldTrapLesson = { kind: 'lesson'; lesson: 'trap'; setupConfirmed?: undefined }

function restoreScreen(screen: GuideScreen | OldQuestionScreen | OldTrapLesson | null, fallback: GuideScreen): GuideScreen {
  if (screen?.kind === 'question' && (screen.question === 'scope' || screen.question === 'opening')) {
    return { kind: 'question', question: 'sink-details' }
  }
  if (screen?.kind === 'lesson' && screen.lesson === 'trap') {
    return screen.setupConfirmed === true ? screen : trapReady
  }
  return screen ?? fallback
}

function GuideHeading({ label, title, description }: {
  label?: string
  title: string
  description?: string
}) {
  return (
    <header className="guide-heading">
      {label && <StatusLabel tone="accent">{label}</StatusLabel>}
      <h1 id="guide-title" tabIndex={-1}>{title}</h1>
      {description && <p>{description}</p>}
    </header>
  )
}

function GuideActions({ children }: { children: ReactNode }) {
  return <div className="guide-actions">{children}</div>
}

function CheckProgress({ step }: { step: 1 | 2 }) {
  return (
    <div className="guide-progress">
      <span id="guide-progress-label">Step {step} of 2</span>
      <progress aria-labelledby="guide-progress-label" value={step} max={2} />
    </div>
  )
}

function GuideOption({ label, name, checked, onChange, type = 'radio' }: {
  label: string
  name: string
  checked: boolean
  onChange: () => void
  type?: 'radio' | 'checkbox'
}) {
  const isCheckbox = type === 'checkbox'

  return (
    <label className="guide-option">
      <input type={type} name={name} className="sr-only" checked={checked} onChange={onChange} />
      <span className={isCheckbox ? 'guide-radio guide-checkbox' : 'guide-radio'} aria-hidden="true">
        {isCheckbox && checked && <Check size={14} strokeWidth={3} />}
      </span>
      <span>{label}</span>
    </label>
  )
}

function PlumbingSetupPanel({ onNext, answers, onAnswer }: {
  onNext: MoveTo
  answers: GuideAnswers
  onAnswer: (patch: Partial<GuideAnswers>) => void
}) {
  const setup = answers.setup ?? null
  const safetyConfirmed = answers.trapSafety === true
  const rulesConfirmed = answers.trapRules === true
  const next = setup && plumbingSetupNext(setup, safetyConfirmed, rulesConfirmed)

  return (
    <>
      <GuideHeading title="Which plumbing setup do you have?" description="Choose the closest match based on what you can see without touching the pipes." />
      <form className="guide-stack" onSubmit={(event) => {
        event.preventDefault()
        if (next) onNext(next)
      }}>
        <PlumbingSetupOptions selected={setup} onSelect={(choice) => onAnswer({ setup: choice, trapSafety: false, trapRules: false })} />
        {setup === 'plastic' && (
          <section className="guide-question" aria-labelledby="setup-confirm-title">
            <h2 id="setup-confirm-title">Before removing the trap</h2>
            <p id="setup-confirm-description">Confirm both to open the tutorial. If either is unclear, continue for maintenance guidance.</p>
            <fieldset className="guide-options" aria-labelledby="setup-confirm-title" aria-describedby="setup-confirm-description">
              <GuideOption name="setup-safety" type="checkbox" checked={safetyConfirmed}
                label="Only this sink is slow. The basin is empty, with no leak, overflow, or backup. No one used chemical drain cleaner."
                onChange={() => onAnswer({ trapSafety: !safetyConfirmed })} />
              <GuideOption name="setup-rules" type="checkbox" checked={rulesConfirmed}
                label="I’ve confirmed my building allows me to remove this trap."
                onChange={() => onAnswer({ trapRules: !rulesConfirmed })} />
            </fieldset>
          </section>
        )}
        <GuideActions>
          <Button type="submit" disabled={!next}>{next?.kind === 'lesson' ? 'Watch P-trap tutorial' : 'See next steps'}</Button>
        </GuideActions>
      </form>
    </>
  )
}

type QuestionFormProps = {
  onNext: MoveTo
}

function SafetyPanel({ choices, onToggle, onNext }: QuestionFormProps & {
  choices: readonly SafetyChoice[]
  onToggle: (choice: SafetyChoice) => void
}) {
  const next = safetyNext(choices)

  return (
    <>
      <CheckProgress step={1} />
      <GuideHeading title="Do you notice any warning signs?" description="Leave the tap off while you answer. Select all that apply." />
      <form className="guide-stack" onSubmit={(event) => {
        event.preventDefault()
        if (next) onNext(next)
      }}>
        <fieldset className="guide-options" aria-labelledby="guide-title">
          {safetyOptions.map(({ id, label }) => (
            <GuideOption key={id} label={label} name="safety" type="checkbox"
              checked={choices.includes(id)} onChange={() => onToggle(id)} />
          ))}
        </fieldset>
        <GuideActions>
          <Button type="submit" disabled={!next}>Continue</Button>
        </GuideActions>
      </form>
    </>
  )
}

function SinkDetailsPanel({ details, onChange, onNext }: QuestionFormProps & {
  details: SinkDetails
  onChange: (details: SinkDetails) => void
}) {
  const next = sinkDetailsNext(details)
  const canSkipOpening = details.scope === 'multiple' || details.scope === 'unsure'

  return (
    <>
      <CheckProgress step={2} />
      <GuideHeading title="Tell us about your sink" />
      <form className="guide-stack" onSubmit={(event) => {
        event.preventDefault()
        if (next) onNext(next)
      }}>
        <section className="guide-question" aria-labelledby="sink-scope-title">
          <h2 id="sink-scope-title">Is it just this sink?</h2>
          <p id="sink-scope-description">Think about other drains you’ve already used.</p>
          <fieldset className="guide-options" aria-labelledby="sink-scope-title" aria-describedby="sink-scope-description">
            {scopeOptions.map(({ id, label }) => (
              <GuideOption key={id} label={label} name="sink-scope"
                checked={details.scope === id} onChange={() => onChange({ ...details, scope: id })} />
            ))}
          </fieldset>
        </section>
        <section className="guide-question" aria-labelledby="drain-opening-title">
          <h2 id="drain-opening-title">What can you see around the drain?</h2>
          {canSkipOpening ? (
            <p role="status">You can skip this question.</p>
          ) : (
            <>
              <p id="drain-opening-description">Look at the surface, without lifting the stopper.</p>
              <fieldset className="guide-options" aria-labelledby="drain-opening-title" aria-describedby="drain-opening-description">
                {openingOptions.map(({ id, label }) => (
                  <GuideOption key={id} label={label} name="drain-opening"
                    checked={details.opening === id} onChange={() => onChange({ ...details, opening: id })} />
                ))}
              </fieldset>
            </>
          )}
        </section>
        <GuideActions>
          <Button type="submit" disabled={!next}>Continue</Button>
        </GuideActions>
      </form>
    </>
  )
}

function QuestionPanel({ question, onNext, choice, onChoose }: {
  question: QuestionContent
  onNext: MoveTo
  choice?: number
  onChoose: (index: number) => void
}) {
  const selected = choice === undefined ? undefined : question.options[choice]

  return (
    <>
      <GuideHeading label="After the check" title={question.title} description={question.description} />
      <form
        className="guide-stack"
        onSubmit={(event) => {
          event.preventDefault()
          if (selected) onNext(selected.next, selected.label)
        }}
      >
        <fieldset className="guide-options" aria-labelledby="guide-title">
          {question.options.map((option, index) => (
            <GuideOption key={option.label} label={option.label} name="guide-option"
              checked={index === choice} onChange={() => onChoose(index)} />
          ))}
        </fieldset>
        <GuideActions>
          <Button type="submit" disabled={!selected}>Continue</Button>
        </GuideActions>
      </form>
    </>
  )
}

function SourceLink({ source }: { source: LessonContent['source'] }) {
  return <a className="guide-source" href={source.url} target="_blank" rel="noreferrer">{source.title}</a>
}

function guideStage(screen: GuideScreen) {
  return screen.kind === 'lesson' ? 1
    : screen.kind === 'outcome' || screen.kind === 'report'
      || (screen.kind === 'question' && (screen.question === 'check-again' || screen.question === 'after-trap')) ? 2 : 0
}

function ProgressStages({ screen, trail }: { screen: GuideScreen; trail: GuideScreen[] }) {
  const stage = guideStage(screen)

  return (
    <ol className="guide-stages" aria-label="Guide progress">
      {['Check', 'Learn', 'Next step'].map((label, index) => {
        const completed = index < stage && trail.some((step) => step.kind !== 'intro' && guideStage(step) === index)
        return (
          <li key={label} aria-current={index === stage ? 'step' : undefined} data-complete={completed || undefined}>
            {completed && <Check size={14} aria-hidden="true" />}
            <span>{label}</span>
            {completed && <span className="sr-only"> completed</span>}
          </li>
        )
      })}
    </ol>
  )
}

function SaveResult({ outcome }: { outcome: OutcomeId }) {
  const [saved, setSaved] = useState(() => readSavedNextSteps().includes(outcome))
  const [feedback, setFeedback] = useState('')

  return (
    <>
      <Button variant="quiet" aria-disabled={saved || undefined} onClick={() => {
        if (saved) return
        const stored = setSavedNextStep(outcome, true) !== null
        setSaved(stored)
        setFeedback(stored ? 'Next step saved on this device.' : 'Saving is unavailable in this browser.')
      }}>
        {saved && <Check size={17} aria-hidden="true" />}
        {saved ? 'Next step saved' : 'Save this next step'}
      </Button>
      {feedback && <p className="guide-feedback" role="status">{feedback}</p>}
    </>
  )
}

function GuideBody({ screen, reference, returnTo, answers, chapters, onAnswer, onChapter, onNext, onResume, onDoneReport }: {
  screen: Exclude<GuideScreen, { kind: 'question'; question: 'safety' | 'sink-details' }>
  reference: boolean
  returnTo: string
  answers: GuideAnswers
  chapters: Partial<Record<LessonId, number>>
  onAnswer: (patch: Partial<GuideAnswers>) => void
  onChapter: (lesson: LessonId, index: number) => void
  onNext: MoveTo
  onResume: (checkpoint: GuideCheckpoint) => void
  onDoneReport: (outcome: OutcomeId) => void
}) {
  const progress = reference ? null : readIssueProgress()
  const resume = progress && unfinishedCheckpoint(progress.checkpoint)

  if (screen.kind === 'intro') {
    return (
      <>
        <div className="guide-intro">
          <span className="guide-symbol"><Droplets size={25} aria-hidden="true" /></span>
          <GuideHeading label="Guided check" title={slowSinkDrain.title} description="Answer up to three questions to find your next step." />
        </div>
        <GuideActions>
          {resume ? <Button onClick={() => onResume(resume)}>Continue guide</Button>
            : <Button onClick={() => onNext(firstQuestion)}>Start guided check</Button>}
          <ButtonLink variant="secondary" to={trapGuidePath}
            state={{ screen: trapReady, trail: [], previousEntry: true, returnTo } satisfies GuideHistoryState}>
            Check your plumbing setup
          </ButtonLink>
          <div className="guide-utility-actions">
            {resume && <Button variant="quiet" onClick={() => onNext(firstQuestion)}>Start a new check</Button>}
            <SaveGuideButton />
          </div>
        </GuideActions>
      </>
    )
  }

  if (screen.kind === 'trap-ready') {
    return <PlumbingSetupPanel onNext={onNext} answers={answers} onAnswer={onAnswer} />
  }

  if (screen.kind === 'question') {
    const earlierChoice = answers.followUp?.question === screen.question ? answers.followUp.index : undefined
    return <QuestionPanel question={followUpQuestions[screen.question]} onNext={onNext}
      choice={answers.followUps?.[screen.question] ?? earlierChoice}
      onChoose={(index) => onAnswer({ followUps: { ...answers.followUps, [screen.question]: index } })} />
  }

  if (screen.kind === 'lesson') {
    const lesson = lessons[screen.lesson]
    const nextScreen: GuideScreen = screen.lesson === 'observe'
      ? { kind: 'report', outcome: 'persisting' }
      : { kind: 'question', question: screen.lesson === 'trap' ? 'after-trap' : 'check-again' }
    return (
      <>
        <GuideHeading label="Animated guide" title={lesson.title} />
        <GuidePreparation {...lesson.preparation} />
        <GuideVideo lessonId={screen.lesson} initialStep={chapters[screen.lesson]}
          onStepChange={(index) => onChapter(screen.lesson, index)} />
        <GuideActions>
          <Button onClick={() => onNext(nextScreen)}>{screen.lesson === 'observe' ? 'Draft a maintenance request' : 'Record what happened'}</Button>
        </GuideActions>
        <SourceLink source={lesson.source} />
      </>
    )
  }

  const outcome = outcomes[screen.outcome]
  if (screen.kind === 'report' && outcome.report) {
    const draft = answers.drafts?.[screen.outcome] ?? (answers.draft?.outcome === screen.outcome ? answers.draft.message : outcome.report)
    return (
      <>
        <GuideHeading
          label="Maintenance request"
          title="Draft a message"
          description="Fill in the details below, then copy the message for your building’s maintenance channel."
        />
        <MaintenanceDraft initialMessage={draft}
          onEdit={(message) => onAnswer({ drafts: { ...answers.drafts, [screen.outcome]: message } })} />
        <div className="guide-utility-actions">
          <ButtonLink variant="quiet" to={returnTo} onClick={() => onDoneReport(screen.outcome)}>Done</ButtonLink>
        </div>
      </>
    )
  }

  const Icon = outcome.tone === 'warning' ? CircleAlert : outcome.tone === 'positive' ? CheckCircle2 : BookOpen
  const needsSetup = screen.outcome === 'surface-slow'
  const isPaused = screen.outcome === 'deferred'
  const hasNextAction = needsSetup || !!outcome.report || isPaused

  return (
    <>
      <div className={`guide-outcome guide-outcome--${outcome.tone}`}>
        <Icon size={25} aria-hidden="true" />
        <GuideHeading label={outcome.label} title={outcome.title} description={outcome.reason} />
      </div>
      <Card className="guide-card">
        <h2>What to do next</h2>
        <ul className="guide-next-list">
          {outcome.next.map((item) => <li key={item}>{item}</li>)}
          {screen.kind === 'outcome' && screen.outcome === 'urgent' && screen.alsoUsedDrainCleaner && (
            <li>Avoid adding other products or touching liquid around the drain. Tell maintenance that drain cleaner was used.</li>
          )}
        </ul>
      </Card>
      <GuideActions>
        {needsSetup && (
          <Button onClick={() => onNext(trapReady)}>Check your plumbing setup</Button>
        )}
        {outcome.report && (
          <Button variant={needsSetup ? 'secondary' : 'primary'}
            onClick={() => onNext({ kind: 'report', outcome: screen.outcome })}>
            Draft a maintenance request
          </Button>
        )}
        {isPaused && (resume ? <Button onClick={() => onResume(resume)}>Return to the check</Button> : (
          <ButtonLink to={slowDrainPath}>Open the guide</ButtonLink>
        ))}
        {!hasNextAction && <ButtonLink to={returnTo}>Done</ButtonLink>}
        {(outcome.tone !== 'warning' || hasNextAction) && (
          <div className="guide-utility-actions">
            {outcome.tone !== 'warning' && <SaveResult outcome={screen.outcome} />}
            {hasNextAction && <ButtonLink variant="quiet" to={returnTo}>Done</ButtonLink>}
          </div>
        )}
      </GuideActions>
      <SourceLink source={outcome.source} />
    </>
  )
}

export function SlowDrainGuide() {
  const location = useLocation()
  const navigate = useNavigate()
  const lastLocation = useRef(location.key)
  const inTrapGuide = Boolean(matchPath(trapGuidePath, location.pathname))
  const path = inTrapGuide ? trapGuidePath : slowDrainPath
  const state = location.state as GuideHistoryState | GuideScreen | OldQuestionScreen | OldTrapLesson | null
  const guideState = state && 'screen' in state ? state : null
  const requestedScreen = restoreScreen(state && 'screen' in state ? state.screen : state, inTrapGuide ? trapReady : initialScreen)
  const reference = guideState?.reference ?? false
  const [answers, setAnswers] = useState<GuideAnswers>(() => reference ? {} : readIssueProgress()?.answers ?? {})
  const [chapters, setChapters] = useState<Partial<Record<LessonId, number>>>(() => reference ? {} : readIssueProgress()?.chapters ?? {})
  const needsRecheck = requestedScreen.kind === 'lesson' && requestedScreen.lesson === 'trap'
    && (answers.trapSafety === false || answers.trapRules === false)
  const screen = needsRecheck ? trapReady : requestedScreen
  const previousScreens = guideState?.trail ?? emptyTrail
  const trail = needsRecheck && previousScreens.at(-1)?.kind === 'trap-ready' ? previousScreens.slice(0, -1) : previousScreens
  const returnTo = guideState?.returnTo ?? exploreTopic
  const returnLabel = returnTo === '/' ? 'Home' : returnTo === '/saved' ? 'Saved' : returnTo === '/updates' ? 'Updates' : 'Explore'

  function updateAnswers(patch: Partial<GuideAnswers>) {
    setAnswers((previous) => ({ ...previous, ...patch }))
    if (!reference) rememberAnswers(patch)
  }

  function resumeGuide(checkpoint: GuideCheckpoint) {
    const saved = readIssueProgress()
    setAnswers(saved?.answers ?? {})
    setChapters(saved?.chapters ?? {})
    const resumeState: GuideHistoryState = { screen: checkpoint.screen, trail: checkpoint.trail, returnTo }
    void navigate(checkpoint.path, { state: resumeState })
  }

  function moveTo(next: GuideScreen, result?: string) {
    if (screen.kind === 'intro') {
      setAnswers({})
      setChapters({})
    }
    const nextTrail = [...trail, screen]
    if (!reference) rememberCheckpoint({ path, screen: next, trail: nextTrail }, screen, result)
    const nextState: GuideHistoryState = { screen: next, trail: nextTrail, previousEntry: true, reference, returnTo }
    void navigate(path, { state: nextState })
  }

  function goBack() {
    const previous = trail.at(-1)
    if (guideState && (!guideState.previousEntry || needsRecheck) && previous) {
      const previousState: GuideHistoryState = { screen: previous, trail: trail.slice(0, -1), reference, returnTo }
      void navigate(path, { replace: true, state: previousState })
      return
    }
    void navigate(-1)
  }

  useEffect(() => {
    if (screen.kind !== 'intro' && !reference) rememberCheckpoint({ path, screen, trail })
  }, [path, reference, screen, trail])

  useEffect(() => {
    if (lastLocation.current === location.key) return

    lastLocation.current = location.key
    window.scrollTo(0, 0)
    document.getElementById('main-content')?.scrollTo(0, 0)
    document.getElementById('guide-title')?.focus({ preventScroll: true })
  }, [location.key])

  return (
    <div className="guide-stack">
      <div className="guide-toolbar">
        {screen.kind === 'intro' ? (
          <ButtonLink variant="quiet" to={returnTo}>Back to {returnLabel}</ButtonLink>
        ) : screen.kind === 'trap-ready' && inTrapGuide && !guideState ? (
          <ButtonLink variant="quiet" to={slowDrainPath}>Back to slow sink drain</ButtonLink>
        ) : (
          <>
            <Button variant="quiet" onClick={goBack}>Back</Button>
            <p className="guide-context">{slowSinkDrain.title}</p>
          </>
        )}
      </div>
      {screen.kind !== 'intro' && <ProgressStages screen={screen} trail={trail} />}
      {screen.kind === 'question' && screen.question === 'safety' ? (
        <SafetyPanel choices={answers.safety ?? []}
          onToggle={(choice) => updateAnswers({ safety: toggleSafetyChoice(answers.safety ?? [], choice), trapSafety: false })}
          onNext={moveTo} />
      ) : screen.kind === 'question' && screen.question === 'sink-details' ? (
        <SinkDetailsPanel details={answers.sink ?? {}}
          onChange={(details) => updateAnswers({ sink: details, trapSafety: false })} onNext={moveTo} />
      ) : (
        <GuideBody key={location.key} screen={screen} reference={reference} returnTo={returnTo}
          answers={answers} chapters={chapters} onAnswer={updateAnswers}
          onChapter={(lesson, index) => {
            setChapters((previous) => ({ ...previous, [lesson]: index }))
            if (!reference) rememberChapter(lesson, index)
          }} onNext={moveTo} onResume={resumeGuide} onDoneReport={(outcome) => {
            if (!reference) completeMaintenanceDraft({ path, screen, trail }, outcome)
          }} />
      )}
    </div>
  )
}
