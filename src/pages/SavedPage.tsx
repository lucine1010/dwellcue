import { useState } from 'react'
import { Link } from 'react-router'
import { Button, ButtonLink } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { PageHeader } from '../components/ui/PageHeader'
import { slowSinkDrain } from '../data/issues'
import { outcomes, slowDrainPath } from '../features/slow-drain/guideContent'
import type { OutcomeId } from '../features/slow-drain/guideContent'
import type { GuideHistoryState } from '../features/slow-drain/issueProgress'
import { readSavedGuide, readSavedNextSteps, setSavedGuide, setSavedNextStep } from '../features/slow-drain/savedResult'

export function SavedPage() {
  const [guideSaved, setGuideSaved] = useState(readSavedGuide)
  const [nextSteps, setNextSteps] = useState(readSavedNextSteps)
  const [feedback, setFeedback] = useState('')
  const guideLinkState: GuideHistoryState = { screen: { kind: 'intro' }, trail: [], returnTo: '/saved' }

  function removeGuide() {
    const removed = setSavedGuide(false)
    if (removed) {
      setGuideSaved(false)
      document.getElementById('saved-guides-title')?.focus()
    }
    setFeedback(removed ? 'Removed the saved guide.' : 'Could not remove the saved guide.')
  }

  function removeNextStep(outcome: OutcomeId) {
    const remaining = setSavedNextStep(outcome, false)
    if (remaining) {
      setNextSteps(remaining)
      document.getElementById('saved-steps-title')?.focus()
    }
    setFeedback(remaining ? `Removed ${outcomes[outcome].title}.` : 'Could not remove the saved next step.')
  }

  return (
    <>
      <PageHeader title="Saved" />
      <div className="tracking-sections">
        {feedback && <p className="guide-feedback" role="status">{feedback}</p>}
        <section className="tracking-sections" aria-labelledby="saved-guides-title">
          <h2 className="tracking-section-title" id="saved-guides-title" tabIndex={-1}>Saved Guides</h2>
          {guideSaved ? (
            <Card className="tracking-card">
              <h3><Link className="saved-item-link" to={slowDrainPath} state={guideLinkState}>{slowSinkDrain.title}</Link></h3>
              <div className="guide-utility-actions">
                <Button variant="quiet" onClick={removeGuide}>Remove guide</Button>
              </div>
            </Card>
          ) : (
            <Card className="tracking-card">
              <h3>No saved guides yet</h3>
              <p className="tracking-muted">Save the slow sink drain guide to find it here later.</p>
              <div className="tracking-actions"><ButtonLink variant="secondary" to={slowDrainPath} state={guideLinkState}>Open the sink check</ButtonLink></div>
            </Card>
          )}
        </section>
        <section className="tracking-sections" aria-labelledby="saved-steps-title">
          <h2 className="tracking-section-title" id="saved-steps-title" tabIndex={-1}>Saved Next Steps</h2>
          {nextSteps.length === 0 ? (
            <Card className="tracking-card">
              <h3>No saved next steps yet</h3>
              <p className="tracking-muted">Save a recommendation at the end of the sink check.</p>
            </Card>
          ) : nextSteps.map((outcome) => (
            <Card className="tracking-card" key={outcome}>
              <p className="tracking-meta">{slowSinkDrain.title}</p>
              <h3><Link className="saved-item-link" to={slowDrainPath}
                state={{ screen: { kind: 'outcome', outcome }, trail: [], reference: true, returnTo: '/saved' } satisfies GuideHistoryState}>
                {outcomes[outcome].title}
              </Link></h3>
              <p className="tracking-muted">{outcomes[outcome].reason}</p>
              <div className="guide-utility-actions">
                <Button variant="quiet" aria-label={`Remove ${outcomes[outcome].title}`} onClick={() => removeNextStep(outcome)}>
                  Remove next step
                </Button>
              </div>
            </Card>
          ))}
        </section>
      </div>
    </>
  )
}
