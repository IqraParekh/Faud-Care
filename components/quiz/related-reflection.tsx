'use client'

import { useState } from 'react'
import { cn } from '@/lib/utils'
import { ctaVariants } from '@/components/ui/cta'
import { reflectionCards, type CardCategory } from '@/lib/wellbeing/content'

/** One question to sit with after a quiz, opened in place so the result stays in view. */
export function RelatedReflection({ label, theme, onOpen }: { label: string; theme: CardCategory; onOpen?: () => void }) {
  const [question, setQuestion] = useState<string | null>(null)

  if (question) {
    return (
      <p role="status" className="fuad-rise w-full rounded-3xl border border-border bg-card px-6 py-8 text-center font-heading text-xl leading-snug text-navy">
        <span className="text-balance">{question}</span>
      </p>
    )
  }
  return (
    <button
      type="button"
      onClick={() => {
        const pool = reflectionCards.filter((c) => c.category === theme)
        setQuestion(pool[Math.floor(Math.random() * pool.length)].question)
        onOpen?.()
      }}
      className={cn(ctaVariants({ variant: 'outline', size: 'md' }))}
    >
      {label}
    </button>
  )
}
