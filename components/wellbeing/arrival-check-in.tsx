'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { cn } from '@/lib/utils'
import { ctaVariants } from '@/components/ui/cta'
import { ChoiceChips } from '@/components/wellbeing/choice-chips'
import { OneMinutePause } from '@/components/wellbeing/one-minute-pause'
import { arrivals } from '@/lib/wellbeing/content'

/**
 * "How are you arriving today?" The choice lives only in this component's
 * memory: it is never saved, sent, or passed to analytics or Meta.
 */
export function ArrivalCheckIn() {
  const [selected, setSelected] = useState<string | null>(null)
  const responseRef = useRef<HTMLDivElement>(null)

  // On a small screen the reflection may open below the fold: bring it into view.
  useEffect(() => {
    if (selected) responseRef.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
  }, [selected])

  const arrival = arrivals.find((a) => a.id === selected)

  return (
    <div>
      <ChoiceChips label="How are you arriving today?" options={arrivals} selected={selected} onSelect={setSelected} mobile="grid" />

      <div ref={responseRef} aria-live="polite" className="scroll-mb-6">
        {arrival ? (
          <div key={arrival.id} className="fuad-rise mx-auto mt-10 flex max-w-xl flex-col items-center gap-4 text-center">
            <p className="text-sm text-muted-foreground">You chose {arrival.label}.</p>
            <p className="text-balance font-heading text-xl leading-relaxed text-navy sm:text-2xl">{arrival.reflection}</p>
            <div className="mt-3 flex w-full flex-col items-stretch gap-2 sm:w-auto sm:flex-row sm:items-center sm:gap-3">
              <OneMinutePause className="whitespace-nowrap" />
              <Link href={arrival.explore.href} className={cn(ctaVariants({ variant: 'ghost', size: 'md' }), 'max-sm:px-0 max-sm:text-sm sm:whitespace-nowrap sm:px-4')}>
                {arrival.explore.label}
                <ArrowRight className="size-4 transition-transform duration-500 group-hover:translate-x-0.5" aria-hidden="true" />
              </Link>
            </div>
            {arrival.offerSupport && (
              <p className="mt-2 max-w-md text-pretty text-sm leading-relaxed text-muted-foreground">
                If you’d like someone to talk to,{' '}
                <Link href="/support" className="text-navy underline underline-offset-4">
                  FUAD is here
                </Link>
                . If you feel unsafe or in crisis, please contact your local emergency services or someone you trust now.
              </p>
            )}
          </div>
        ) : null}
      </div>

      <p className="mt-8 text-center text-sm text-muted-foreground">Just for you. Your choice isn’t saved or shared.</p>
    </div>
  )
}
