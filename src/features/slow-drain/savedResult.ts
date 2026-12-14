import { outcomes } from './guideContent'
import type { OutcomeId } from './guideContent'

const legacyResultKey = 'dwellcue.saved-sink-check'
const savedStepsKey = 'dwellcue.saved-sink-next-steps'
const savedGuideKey = 'dwellcue.saved-sink-guide'

function isOutcome(value: unknown): value is OutcomeId {
  return typeof value === 'string' && Object.hasOwn(outcomes, value)
}

export function readSavedNextSteps(): OutcomeId[] {
  try {
    const stored = localStorage.getItem(savedStepsKey)
    if (stored === null) {
      const legacy = localStorage.getItem(legacyResultKey)
      return isOutcome(legacy) ? [legacy] : []
    }
    const parsed: unknown = JSON.parse(stored)
    return Array.isArray(parsed) ? [...new Set(parsed.filter(isOutcome))] : []
  } catch {
    return []
  }
}

export function setSavedNextStep(outcome: OutcomeId, saved: boolean): OutcomeId[] | null {
  const current = readSavedNextSteps().filter((item) => item !== outcome)
  const steps = saved ? [outcome, ...current] : current

  try {
    localStorage.setItem(savedStepsKey, JSON.stringify(steps))
    return steps
  } catch {
    return null
  }
}

export function readSavedGuide() {
  try {
    return localStorage.getItem(savedGuideKey) === 'true'
  } catch {
    return false
  }
}

export function setSavedGuide(saved: boolean) {
  try {
    if (saved) localStorage.setItem(savedGuideKey, 'true')
    else localStorage.removeItem(savedGuideKey)
    return true
  } catch {
    return false
  }
}
