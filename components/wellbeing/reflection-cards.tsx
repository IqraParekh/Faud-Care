'use client'

import { useEffect, useRef, useState, type TouchEvent } from 'react'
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

  // Links such as /quiz#reflect-emotions open the cards on that theme.
  useEffect(() => {
    const openTheme = () => {
      const theme = /^#reflect-([a-z-]+)$/.exec(window.location.hash)?.[1]
      const match = cardCategories.find((c) => c.toLowerCase().replace(/\s+/g, '-') === theme)
      if (!match) return
      setCategory(match)
      setCard(null)
      document.getElementById('reflect')?.scrollIntoView({ block: 'start' })
    }
    openTheme()
    window.addEventListener('hashchange', openTheme)
    return () => window.removeEventListener('hashchange', openTheme)
  }, [])

  const lastDraw = useRef(0)
  const touchStart = useRef<{ x: number; y: number } | null>(null)

  function draw() {
    // One card at a time, even if a tap lands twice.
    if (Date.now() - lastDraw.current < 500) return
    lastDraw.current = Date.now()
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

  function onTouchEnd(e: TouchEvent) {
    const from = touchStart.current
    touchStart.current = null
    if (!from) return
    const dx = e.changedTouches[0].clientX - from.x
    const dy = e.changedTouches[0].clientY - from.y
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.5) draw()
  }

  return (
    <div className="flex flex-col items-center">
      <ChoiceChips label="Choose a theme" options={categoryOptions} selected={category} onSelect={chooseCategory} />

      <div className="relative mt-10 w-[calc(100%-1rem)] max-w-sm sm:mt-12">
        {/* The rest of the deck, resting underneath. */}
        <div aria-hidden="true" className="absolute inset-0 rotate-3 rounded-3xl border border-border bg-card/70" />
        <div aria-hidden="true" className="absolute inset-0 -rotate-2 rounded-3xl border border-border bg-card/80" />

        {/* Tapping or swiping the card is a shortcut; the button below does the same for everyone. */}
        <div
          aria-live="polite"
          onClick={draw}
          onTouchStart={(e) => {
            touchStart.current = { x: e.touches[0].clientX, y: e.touches[0].clientY }
          }}
          onTouchEnd={onTouchEnd}
          className="relative cursor-pointer touch-pan-y select-none [perspective:1200px]"
        >
          {card ? (
            <div
              key={card.id}
              className="fuad-card-turn flex min-h-72 sm:min-h-80 flex-col items-center justify-center gap-6 rounded-3xl border border-border bg-card px-8 py-12 text-center shadow-[0_24px_50px_-36px_rgba(35,55,79,0.5)]"
            >
              <span className="text-[13px] font-medium uppercase tracking-[0.22em] text-muted-foreground">{card.category}</span>
              <p className="text-balance font-heading text-2xl leading-snug text-navy">{card.question}</p>
              <span className="h-px w-10 bg-sage/60" aria-hidden="true" />
            </div>
          ) : (
            <div className="flex min-h-72 sm:min-h-80 flex-col items-center justify-center rounded-3xl bg-navy px-8 py-12 text-center shadow-[0_24px_50px_-36px_rgba(35,55,79,0.5)]">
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

      <button type="button" onClick={draw} className={cn(ctaVariants({ variant: 'primary', size: 'md' }), 'mt-10 w-full max-w-sm sm:mt-12 sm:w-auto')}>
        {card ? 'Draw another card' : 'Draw a card'}
      </button>
      <p className="mt-4 text-sm text-muted-foreground">Tap or swipe the card for another. There’s no right answer.</p>
    </div>
  )
}
