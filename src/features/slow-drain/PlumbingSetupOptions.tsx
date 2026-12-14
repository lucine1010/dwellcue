import { CircleHelp } from 'lucide-react'
import trapPoster from '../../assets/drain-trap-poster.webp'
import { plumbingSetups } from './guideContent'
import type { PlumbingSetup } from './guideContent'

function SetupIllustration({ setup }: { setup: PlumbingSetup }) {
  if (setup === 'plastic') {
    return <img className="guide-setup-illustration" src={trapPoster} width={768} height={480} alt="" />
  }

  return (
    <span className="guide-setup-illustration" aria-hidden="true">
      {setup === 'other' ? (
        <span className="guide-bottle-trap"><span /></span>
      ) : (
        <span className="guide-setup-cabinet"><CircleHelp size={20} /></span>
      )}
    </span>
  )
}

export function PlumbingSetupOptions({ selected, onSelect }: {
  selected: PlumbingSetup | null
  onSelect: (setup: PlumbingSetup) => void
}) {
  return (
    <fieldset className="guide-options guide-setup-options" aria-labelledby="guide-title">
      {plumbingSetups.map(({ id, label, description }) => (
        <label key={id} className="guide-option guide-setup-option">
          <input
            type="radio"
            name="plumbing-setup"
            className="sr-only"
            aria-labelledby={`setup-${id}-label`}
            aria-describedby={`setup-${id}-description`}
            checked={selected === id}
            onChange={() => onSelect(id)}
          />
          <span className="guide-radio" aria-hidden="true" />
          <SetupIllustration setup={id} />
          <span className="guide-setup-copy">
            <span id={`setup-${id}-label`}>{label}</span>
            <span id={`setup-${id}-description`}>{description}</span>
          </span>
        </label>
      ))}
    </fieldset>
  )
}
