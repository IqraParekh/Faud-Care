'use client'

import { cn } from '@/lib/utils'

type Props = {
  label: string
  options: { id: string; label: string }[]
  /** The highlighted choice, if the choice stays selected. */
  selected?: string | null
  onSelect: (id: string) => void
  disabled?: boolean
  className?: string
}

/** A soft row of choices, shared by the wellbeing interactions. */
export function ChoiceChips({ label, options, selected, onSelect, disabled, className }: Props) {
  return (
    <div role="group" aria-label={label} className={cn('flex flex-wrap justify-center gap-2.5', className)}>
      {options.map((o) => (
        <button
          key={o.id}
          type="button"
          aria-pressed={selected === undefined ? undefined : selected === o.id}
          aria-disabled={disabled || undefined}
          onClick={() => !disabled && onSelect(o.id)}
          className={cn(
            'min-h-11 rounded-full border px-5 py-2 text-sm font-medium transition-all duration-500 ease-out outline-none focus-visible:ring-2 focus-visible:ring-ring/70 focus-visible:ring-offset-2 focus-visible:ring-offset-background',
            selected === o.id
              ? 'border-navy bg-navy text-ivory'
              : 'border-border bg-card text-navy/80 hover:-translate-y-0.5 hover:border-sage/60 hover:text-navy hover:shadow-sm',
            disabled && 'opacity-60 hover:translate-y-0 hover:shadow-none',
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  )
}
