'use client'

import { cn } from '@/lib/utils'

type Props = {
  label: string
  options: { id: string; label: string }[]
  /** The highlighted choice, if the choice stays selected. */
  selected?: string | null
  onSelect: (id: string) => void
  disabled?: boolean
  /** On phones: two columns, one full-width column, or a wrapping row. */
  mobile?: 'grid' | 'stack' | 'wrap'
  className?: string
}

/** A soft row of choices, shared by the wellbeing interactions. */
export function ChoiceChips({ label, options, selected, onSelect, disabled, mobile = 'wrap', className }: Props) {
  return (
    <div role="group" aria-label={label} className={cn(
        'gap-3 sm:flex sm:flex-wrap sm:justify-center sm:gap-2.5',
        { grid: 'grid grid-cols-2 *:last:odd:col-span-2', stack: 'grid grid-cols-1', wrap: 'flex flex-wrap justify-center' }[mobile],
        className,
      )}
    >
      {options.map((o) => (
        <button
          key={o.id}
          type="button"
          aria-pressed={selected === undefined ? undefined : selected === o.id}
          aria-disabled={disabled || undefined}
          onClick={() => !disabled && onSelect(o.id)}
          className={cn(
            mobile === 'wrap' ? 'min-h-11 px-4 text-sm' : 'min-h-13 px-4 text-base sm:min-h-11 sm:text-sm',
            'rounded-full border py-2 font-medium active:scale-[0.98] sm:px-5 transition-all duration-500 ease-out outline-none focus-visible:ring-2 focus-visible:ring-ring/70 focus-visible:ring-offset-2 focus-visible:ring-offset-background',
            selected === o.id
              ? 'border-navy bg-navy text-ivory'
              : 'border-border bg-card text-navy/80 hover:border-sage/60 hover:text-navy hover:shadow-sm sm:hover:-translate-y-0.5',
            disabled && 'opacity-60 hover:translate-y-0 hover:shadow-none',
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  )
}
