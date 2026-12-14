import { Check, Copy } from 'lucide-react'
import { useRef, useState } from 'react'
import { Button } from '../../components/ui/Button'

export function MaintenanceDraft({ initialMessage, onEdit }: { initialMessage: string; onEdit?: (message: string) => void }) {
  const [message, setMessage] = useState(initialMessage)
  const [feedback, setFeedback] = useState('')
  const [copied, setCopied] = useState(false)
  const field = useRef<HTMLTextAreaElement>(null)
  const copyAttempt = useRef(0)

  async function copyMessage() {
    const attempt = ++copyAttempt.current
    try {
      await navigator.clipboard.writeText(message.trim())
      if (attempt !== copyAttempt.current) return
      setCopied(true)
      setFeedback('Copied. Paste it into your building’s maintenance channel.')
    } catch {
      if (attempt !== copyAttempt.current) return
      setCopied(false)
      field.current?.focus()
      field.current?.select()
      setFeedback('Message selected. Use your device’s Copy command, then paste it into your building’s maintenance channel.')
    }
  }

  return (
    <div className="guide-draft">
      <label htmlFor="maintenance-message">Your message</label>
      <textarea
        id="maintenance-message"
        ref={field}
        rows={7}
        value={message}
        onChange={(event) => {
          copyAttempt.current += 1
          setMessage(event.target.value)
          onEdit?.(event.target.value)
          setCopied(false)
          setFeedback('')
        }}
      />
      <Button disabled={!message.trim()} onClick={() => void copyMessage()}>
        {copied ? <Check size={18} aria-hidden="true" /> : <Copy size={18} aria-hidden="true" />}
        {copied ? 'Copy message again' : 'Copy message'}
      </Button>
      {feedback && <p className="guide-feedback" role="status">{feedback}</p>}
    </div>
  )
}
