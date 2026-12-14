import { Search, X } from 'lucide-react'
import { useId, useRef } from 'react'

type SearchFieldProps = {
  label: string
  placeholder: string
  value: string
  onChange: (value: string) => void
}

export function SearchField({ label, placeholder, value, onChange }: SearchFieldProps) {
  const id = useId()
  const inputRef = useRef<HTMLInputElement>(null)

  return (
    <div>
      <label htmlFor={id} className="sr-only">{label}</label>
      <div className="search-field">
        <Search size={20} strokeWidth={1.8} aria-hidden="true" />
        <input
          ref={inputRef}
          id={id}
          type="search"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
          autoComplete="off"
          enterKeyHint="search"
        />
        {value && (
          <button
            type="button"
            className="search-clear"
            aria-label="Clear search"
            onClick={() => {
              onChange('')
              inputRef.current?.focus()
            }}
          >
            <X size={19} aria-hidden="true" />
          </button>
        )}
      </div>
    </div>
  )
}
