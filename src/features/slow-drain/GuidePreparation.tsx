import { BrushCleaning, ChevronDown, CircleAlert, Hand, Layers, PaintBucket, Scroll } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import type { LessonPreparation, PreparationTool } from './guideContent'

const tools: Record<PreparationTool, { label: string; icon: LucideIcon }> = {
  bucket: { label: 'Bucket', icon: PaintBucket },
  gloves: { label: 'Cleaning gloves', icon: Hand },
  towel: { label: 'Towel', icon: Layers },
  'soft-brush': { label: 'Soft brush', icon: BrushCleaning },
  'paper-towel': { label: 'Paper towel', icon: Scroll },
}

export function GuidePreparation({ when, safety, supplies }: LessonPreparation) {
  return (
    <section className="guide-preparation" aria-labelledby="guide-prep-title">
      <h2 id="guide-prep-title">Before You Start</h2>
      <div className="guide-prep-section">
        <h3>When to Use This Guide</h3>
        <p>{when}</p>
      </div>
      <aside className="guide-note" aria-labelledby="guide-safety-title">
        <CircleAlert size={18} aria-hidden="true" />
        <div className="guide-prep-section">
          <h3 id="guide-safety-title">Safety</h3>
          {safety.map((point) => <p key={point}>{point}</p>)}
        </div>
      </aside>
      {supplies && (
        <div className="guide-prep-section">
          <h3 id="guide-tools-title">Tools &amp; Materials</h3>
          <ul className="guide-prep-tools" role="list" aria-labelledby="guide-tools-title">
            {supplies.tools.map((tool) => {
              const { label, icon: Icon } = tools[tool]
              return <li key={tool}><Icon size={16} aria-hidden="true" />{label}</li>
            })}
          </ul>
          <details className="guide-prep-resources">
            <summary>Where to find supplies <ChevronDown size={16} aria-hidden="true" /></summary>
            <p>{supplies.where}</p>
          </details>
        </div>
      )}
    </section>
  )
}
