import { ChevronDown, ClipboardList } from 'lucide-react'
import { useState } from 'react'
import { ButtonLink } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { EmptyState } from '../components/ui/EmptyState'
import { PageHeader } from '../components/ui/PageHeader'
import { slowSinkDrain } from '../data/issues'
import { outcomes, slowDrainPath } from '../features/slow-drain/guideContent'
import { issueStatuses, readIssueProgress, unfinishedCheckpoint, updateIssueStatus } from '../features/slow-drain/issueProgress'
import type { GuideHistoryState, IssueProgress, IssueStatus } from '../features/slow-drain/issueProgress'
import { SaveGuideButton } from '../features/slow-drain/SaveGuideButton'

const activityLabels = { guide: 'Guide', result: 'Result', recommendation: 'Next step', status: 'Status' }
const activityDate = new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })

function ActivityTime({ at }: { at: string }) {
  const date = new Date(at)
  return Number.isNaN(date.getTime()) ? null : <time dateTime={at}>{activityDate.format(date)}</time>
}

function TimelineEntries({ entries }: { entries: IssueProgress['activity'] }) {
  return (
    <ol className="tracking-timeline" role="list">
      {entries.map(({ kind, at, text }, index) => (
        <li key={`${at}-${index}`}>
          <div className="tracking-meta"><span>{activityLabels[kind]}</span><ActivityTime at={at} /></div>
          <p>{text}</p>
        </li>
      ))}
    </ol>
  )
}

function nextStepText(progress: IssueProgress) {
  if (progress.status === 'resolved') return 'Keep an eye on this sink during normal use. Start a new check if slow drainage returns.'
  if (progress.status === 'awaiting-maintenance') return 'Follow up through your building’s maintenance channel and keep track of any response.'
  if (progress.recommendation) return outcomes[progress.recommendation.outcome].next[0]
  return 'Continue where you left off to find the next step for this sink.'
}

export function UpdatesPage() {
  const [progress, setProgress] = useState(readIssueProgress)
  const [feedback, setFeedback] = useState('')
  const resume = progress && unfinishedCheckpoint(progress.checkpoint)
  const latest = progress?.activity.at(-1)
  const timeline = progress?.activity.toReversed() ?? []
  const recommendation = progress?.recommendation

  function changeStatus(status: IssueStatus) {
    const saved = updateIssueStatus(status)
    if (saved) setProgress(saved)
    setFeedback(saved ? `Status updated to ${issueStatuses[status]}.` : 'Could not update the status on this device.')
  }

  return (
    <>
      <PageHeader title="Updates" />
      {progress ? (
        <div className="tracking-sections">
          <Card className="tracking-card">
            <h2 className="tracking-issue-title">{slowSinkDrain.title}</h2>
            {latest && (
              <div className="tracking-stack">
                <p className="tracking-meta"><span>Most recent activity</span><ActivityTime at={latest.at} /></p>
                <p>{latest.text}</p>
              </div>
            )}
            <label className="tracking-status">
              <span>Issue status</span>
              <span className="tracking-status-control">
                <span aria-hidden="true">{issueStatuses[progress.status]}</span>
                <ChevronDown size={16} aria-hidden="true" />
                <select value={progress.status} onChange={(event) => changeStatus(event.target.value as IssueStatus)}>
                  {Object.entries(issueStatuses).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                </select>
              </span>
            </label>
            {feedback && <p className="guide-feedback" role="status">{feedback}</p>}
            <section className="tracking-next" aria-labelledby="tracking-next-title">
              <h3 id="tracking-next-title">What to do next</h3>
              <p>{nextStepText(progress)}</p>
            </section>
            <div className="tracking-actions">
              {resume && (
                <ButtonLink to={resume.path} state={{ screen: resume.screen, trail: resume.trail, returnTo: '/updates' } satisfies GuideHistoryState}>
                  Continue guide
                </ButtonLink>
              )}
              {recommendation && !resume && (
                <ButtonLink variant={progress.status === 'resolved' ? 'secondary' : 'primary'} to={slowDrainPath}
                  state={{ screen: recommendation, trail: [], reference: true, returnTo: '/updates' } satisfies GuideHistoryState}>
                  View recommended next step
                </ButtonLink>
              )}
              {!resume && (
                <ButtonLink variant={recommendation && progress.status !== 'resolved' ? 'quiet' : 'primary'} to={slowDrainPath}
                  state={{ screen: { kind: 'intro' }, trail: [], returnTo: '/updates' } satisfies GuideHistoryState}>
                  Open the guide
                </ButtonLink>
              )}
              <div className="guide-utility-actions"><SaveGuideButton /></div>
            </div>
          </Card>
          <section className="tracking-sections" aria-labelledby="activity-timeline-title">
            <h2 className="tracking-section-title" id="activity-timeline-title">Activity timeline</h2>
            <Card className="tracking-card">
              <TimelineEntries entries={timeline.slice(0, 4)} />
              {timeline.length > 4 && (
                <details className="tracking-earlier">
                  <summary>Show earlier activity</summary>
                  <TimelineEntries entries={timeline.slice(4)} />
                </details>
              )}
            </Card>
          </section>
        </div>
      ) : (
        <EmptyState icon={ClipboardList} title="No issue activity yet"
          description="Start the slow sink drain guide to track your progress and next steps here.">
          <ButtonLink to={slowDrainPath}
            state={{ screen: { kind: 'intro' }, trail: [], returnTo: '/updates' } satisfies GuideHistoryState}>
            Open the sink check
          </ButtonLink>
        </EmptyState>
      )}
    </>
  )
}
