import { ChevronDown, CircleAlert } from 'lucide-react'
import type { LessonStep } from './guideContent'

export function GuideSteps({ steps, activeIndex, onOpenStep }: {
  steps: readonly LessonStep[]
  activeIndex: number | null
  onOpenStep: (index: number) => void
}) {
  return (
    <section className="guide-written-steps" aria-labelledby="guide-written-steps-title">
      <h2 id="guide-written-steps-title">Written steps</h2>
      {activeIndex !== null && <p>Open a step to jump to that part of the animation.</p>}
      <ol className="guide-step-list" role="list">
        {steps.map((step, index) => (
          <li key={step.startsAt} className="guide-step" aria-current={activeIndex === index ? 'step' : undefined}>
            <details onToggle={(event) => {
              if (event.currentTarget.open) onOpenStep(index)
            }}>
              <summary>
                <span className="guide-step-number" aria-hidden="true">{index + 1}</span>
                <span className="guide-step-copy">
                  <strong>{step.title}</strong>
                  <span>{step.summary}</span>
                </span>
                <ChevronDown className="guide-step-chevron" size={18} aria-hidden="true" />
              </summary>
              <p className="guide-step-detail">{step.detail}</p>
            </details>
            {step.safety && (
              <p className="guide-step-safety">
                <CircleAlert size={16} aria-hidden="true" />
                <span>{step.safety}</span>
              </p>
            )}
          </li>
        ))}
      </ol>
    </section>
  )
}
