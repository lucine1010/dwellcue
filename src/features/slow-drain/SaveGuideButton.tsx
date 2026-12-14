import { Bookmark, BookmarkCheck } from 'lucide-react'
import { useState } from 'react'
import { Button } from '../../components/ui/Button'
import { readSavedGuide, setSavedGuide } from './savedResult'

export function SaveGuideButton() {
  const [saved, setSaved] = useState(readSavedGuide)
  const [feedback, setFeedback] = useState('')
  const Icon = saved ? BookmarkCheck : Bookmark

  return (
    <>
      <Button variant="quiet" aria-pressed={saved} onClick={() => {
        if (setSavedGuide(!saved)) {
          setSaved(!saved)
          setFeedback(saved ? 'Guide removed from Saved.' : 'Guide saved on this device.')
        } else {
          setFeedback('Saving is unavailable in this browser.')
        }
      }}>
        <Icon size={17} aria-hidden="true" />
        {saved ? 'Guide saved' : 'Save guide'}
      </Button>
      {feedback && <p className={feedback.startsWith('Guide') ? 'sr-only' : 'guide-feedback'} role="status">{feedback}</p>}
    </>
  )
}
