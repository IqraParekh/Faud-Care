'use client'

import { useState } from 'react'
import { cn } from '@/lib/utils'
import { ctaVariants } from '@/components/ui/cta'
import { ChoiceChips } from '@/components/wellbeing/choice-chips'
import { cardCategories, reflectionCards, type ReflectionCard } from '@/lib/wellbeing/content'

const ANY = 'any'
const categoryOptions = [{ id: ANY, label: 'Any' }, ...cardCategories.map((c) => ({ id: c, label: c }))]

/** Draws a question to sit with. Works through every card before repeating one. */
export function ReflectionCards() {
  const [category, setCategory] = useState<string>(ANY)
  const [card, setCard] = useState<ReflectionCard | null>(null)
  const [seen, setSeen] = useState<string[]>([])

  function draw() {
    const pool = reflectionCards.filter((c) => category === ANY || c.category === category)
    let fresh = pool.filter((c) => !seen.includes(c.id))
    let nextSeen = seen
    if (fresh.length === 0) {
      fresh = pool.filter((c) => c.id !== card?.id)
      nextSeen = seen.filter((id) => !pool.some((c) => c.id === id))
    }
    const next = fresh[Math.floor(Math.random() * fresh.length)]
    setCard(next)
    setSeen([...nextSeen, next.id])
  }

  function chooseCategory(id: string) {
    setCategory(id)
    setCard(null)
  }

  return (
    <div className="flex flex-col items-center">
      <ChoiceChips label="Choose a theme" options={categoryOptions} selected={category} onSelect={chooseCategory} />

      <div className="relative mt-12 w-full max-w-sm">
        {/* The rest of the deck, resting underneath. */}
        <div aria-hidden="true" className="absolute inset-0 rotate-3 rounded-3xl border border-border bg-card/70" />
        <div aria-hidden="true" className="absolute inset-0 -rotate-2 rounded-3xl border border-border bg-card/80" />

        <div aria-live="polite" className="relative [perspective:1200px]">
          {card ? (
            <div
              key={card.id}
              className="fuad-card-turn flex min-h-80 flex-col items-center justify-center gap-6 rounded-3xl border border-border bg-card px-8 py-12 text-center shadow-[0_24px_50px_-36px_rgba(35,55,79,0.5)]"
            >
              <span className="text-xs font-medium uppercase tracking-[0.22em] text-muted-foreground">{card.category}</span>
              <p className="text-balance font-heading text-2xl leading-snug text-navy">{card.question}</p>
              <span className="h-px w-10 bg-sage/60" aria-hidden="true" />
            </div>
          ) : (
            <div className="flex min-h-80 flex-col items-center justify-center rounded-3xl bg-navy px-8 py-12 text-center shadow-[0_24px_50px_-36px_rgba(35,55,79,0.5)]">
              <span aria-hidden="true" className="relative mb-8 block size-24">
                <span className="absolute inset-0 rounded-full border border-ivory/15" />
                <span className="absolute inset-3 rounded-full border border-ivory/25" />
                <span className="absolute inset-7 rounded-full bg-sage/60" />
              </span>
              <p className="text-ivory/80">There’s a question here, whenever you’re ready.</p>
            </div>
          )}
        </div>
      </div>

      <button type="button" onClick={draw} className={cn(ctaVariants({ variant: 'primary', size: 'md' }), 'mt-12')}>
        {card ? 'Draw another card' : 'Draw a card'}
      </button>
      <p className="mt-4 text-xs text-muted-foreground">There’s no right answer, and nowhere to write one down.</p>
    </div>
  )
}
