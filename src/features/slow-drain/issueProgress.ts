import { followUpQuestions, lessons, outcomes, slowDrainPath, trapGuidePath } from './guideContent'
import type { GuideScreen, LessonId, OutcomeId, PlumbingSetup, SafetyChoice, SinkDetails } from './guideContent'

const progressKey = 'dwellcue.slow-drain-progress.v1'

export const issueStatuses = {
  'in-progress': 'In Progress',
  resolved: 'Resolved',
  'awaiting-maintenance': 'Awaiting Maintenance',
} as const

export type IssueStatus = keyof typeof issueStatuses
export type GuideHistoryState = {
  screen: GuideScreen
  trail: GuideScreen[]
  previousEntry?: boolean
  reference?: boolean
  returnTo?: string
}

export type GuideCheckpoint = Pick<GuideHistoryState, 'screen' | 'trail'> & {
  path: typeof slowDrainPath | typeof trapGuidePath
}

type Activity = { kind: 'guide' | 'result' | 'recommendation' | 'status'; text: string }
type TimelineEntry = Activity & { at: string }
type FollowUpId = keyof typeof followUpQuestions

export type GuideAnswers = {
  safety?: SafetyChoice[]
  sink?: SinkDetails
  setup?: PlumbingSetup
  trapSafety?: boolean
  trapRules?: boolean
  followUp?: { question: FollowUpId; index: number }
  followUps?: Partial<Record<FollowUpId, number>>
  draft?: { outcome: OutcomeId; message: string }
  drafts?: Partial<Record<OutcomeId, string>>
}

export type IssueProgress = {
  status: IssueStatus
  checkpoint: GuideCheckpoint
  activity: TimelineEntry[]
  answers: GuideAnswers
  chapters: Partial<Record<LessonId, number>>
  recommendation?: Extract<GuideScreen, { kind: 'outcome' }>
}

function isOutcome(value: unknown): value is OutcomeId {
  return typeof value === 'string' && Object.hasOwn(outcomes, value)
}

function isGuideScreen(value: unknown): value is GuideScreen {
  if (!value || typeof value !== 'object' || !('kind' in value)) return false

  switch (value.kind) {
    case 'intro':
    case 'trap-ready':
      return true
    case 'question':
      return 'question' in value && (value.question === 'safety' || value.question === 'sink-details'
        || value.question === 'check-again' || value.question === 'after-trap')
    case 'lesson':
      return 'lesson' in value && (value.lesson === 'observe' || value.lesson === 'surface'
        || (value.lesson === 'trap' && 'setupConfirmed' in value && value.setupConfirmed === true))
    case 'outcome':
      return 'outcome' in value && isOutcome(value.outcome)
    case 'report':
      return 'outcome' in value && isOutcome(value.outcome) && Boolean(outcomes[value.outcome].report)
    default:
      return false
  }
}

export function readIssueProgress(): IssueProgress | null {
  try {
    const saved = JSON.parse(localStorage.getItem(progressKey) ?? 'null') as IssueProgress | null
    const checkpoint = saved?.checkpoint
    if (!saved || !Object.hasOwn(issueStatuses, saved.status) || !checkpoint
      || (checkpoint.path !== slowDrainPath && checkpoint.path !== trapGuidePath)
      || !isGuideScreen(checkpoint.screen) || !Array.isArray(checkpoint.trail) || !checkpoint.trail.every(isGuideScreen)
      || !Array.isArray(saved.activity)) return null

    return { ...saved, answers: saved.answers ?? {}, chapters: saved.chapters ?? {} }
  } catch {
    return null
  }
}

function saveIssue(progress: IssueProgress): IssueProgress | null {
  try {
    localStorage.setItem(progressKey, JSON.stringify(progress))
    return progress
  } catch {
    return null
  }
}

function addActivity(progress: IssueProgress, entries: Activity[]): TimelineEntry[] {
  const at = new Date().toISOString()
  return [...progress.activity, ...entries.map((entry) => ({ ...entry, at }))]
}

export function rememberCheckpoint(checkpoint: GuideCheckpoint, from?: GuideScreen, result?: string) {
  const current = readIssueProgress()
  if (!from && current && JSON.stringify(current.checkpoint) === JSON.stringify(checkpoint)) return

  const progress: IssueProgress = current ?? {
    status: 'in-progress', checkpoint, activity: [], answers: {}, chapters: {},
  }
  const { screen } = checkpoint
  const entries: Activity[] = []
  const startsNewCheck = from?.kind === 'intro'

  if (!current || startsNewCheck) entries.push({ kind: 'guide', text: 'Started the slow sink drain guide' })
  if (from?.kind === 'question' && from.question === 'safety') entries.push({ kind: 'guide', text: 'Completed the safety check' })
  if (from?.kind === 'question' && from.question === 'sink-details') entries.push({ kind: 'guide', text: 'Answered the sink questions' })
  if (from?.kind === 'trap-ready') entries.push({ kind: 'guide', text: 'Checked the plumbing setup' })
  if (from?.kind === 'lesson') entries.push({ kind: 'guide', text: `Completed lesson: ${lessons[from.lesson].title}` })
  if (result) entries.push({ kind: 'result', text: result })
  if (from && screen.kind === 'report') entries.push({ kind: 'guide', text: 'Opened a maintenance message draft' })
  if (from && screen.kind === 'outcome') entries.push({ kind: 'recommendation', text: outcomes[screen.outcome].title })

  saveIssue({
    ...progress,
    checkpoint,
    answers: startsNewCheck ? {} : progress.answers,
    chapters: startsNewCheck ? {} : progress.chapters,
    recommendation: from && screen.kind === 'outcome' ? screen : startsNewCheck ? undefined : progress.recommendation,
    activity: addActivity(progress, entries),
  })
}

export function rememberAnswers(answers: Partial<GuideAnswers>) {
  const progress = readIssueProgress()
  if (progress) saveIssue({ ...progress, answers: { ...progress.answers, ...answers } })
}

export function rememberChapter(lesson: LessonId, index: number) {
  const progress = readIssueProgress()
  if (progress && progress.chapters[lesson] !== index) {
    saveIssue({ ...progress, chapters: { ...progress.chapters, [lesson]: index } })
  }
}

export function completeMaintenanceDraft(checkpoint: GuideCheckpoint, outcome: OutcomeId) {
  const progress = readIssueProgress()
  if (!progress) return

  const recommendation = { kind: 'outcome', outcome } as const
  const entries: Activity[] = [{ kind: 'guide', text: 'Finished reviewing the maintenance draft' }]
  if (progress.recommendation?.outcome !== outcome) {
    entries.push({ kind: 'recommendation', text: outcomes[outcome].title })
  }
  saveIssue({
    ...progress,
    checkpoint: { ...checkpoint, screen: recommendation },
    recommendation,
    activity: addActivity(progress, entries),
  })
}

export function updateIssueStatus(status: IssueStatus) {
  const progress = readIssueProgress()
  if (!progress || progress.status === status) return progress

  return saveIssue({
    ...progress,
    status,
    activity: addActivity(progress, [{ kind: 'status', text: `Changed to ${issueStatuses[status]}` }]),
  })
}

export function unfinishedCheckpoint(checkpoint: GuideCheckpoint): GuideCheckpoint | null {
  const { screen, trail } = checkpoint
  if (screen.kind === 'outcome' && screen.outcome === 'deferred') {
    const previous = trail.at(-1)
    return previous ? { ...checkpoint, screen: previous, trail: trail.slice(0, -1) } : null
  }
  if (screen.kind === 'intro' || (screen.kind === 'outcome' && screen.outcome !== 'surface-slow')) return null
  return checkpoint
}
