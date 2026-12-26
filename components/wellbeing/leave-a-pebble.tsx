'use client'

import { useEffect, useRef, useState } from 'react'
import { cn } from '@/lib/utils'
import { ChoiceChips } from '@/components/wellbeing/choice-chips'
import { pebbleKinds } from '@/lib/wellbeing/content'

/** How long a pebble takes to settle; matches fuad-pebble in globals.css. */
const SETTLE_MS = 2600

/** Resting places: distance from the left (%), from the bottom (px), width (px), tilt (deg). */
const places = [
  [47, 14, 58, -6],
  [28, 10, 46, 8],
  [67, 12, 50, 4],
  [38, 38, 42, 10],
  [58, 40, 44, -10],
  [16, 12, 40, -4],
  [80, 10, 44, 7],
] as const

type Pebble = { id: number; tone: string; reflection: string }

/**
 * "Leave a pebble": choose what you'd like to put down and watch it settle in
 * still water. Nothing is typed, saved or sent; pebbles are gone on leaving.
 */
export function LeaveAPebble() {
  const [pebbles, setPebbles] = useState<Pebble[]>([])
  const [settled, setSettled] = useState(true)
  const waterRef = useRef<HTMLDivElement>(null)
  const latest = pebbles.at(-1)

  useEffect(() => {
    if (settled) return
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const timer = window.setTimeout(() => setSettled(true), reduce ? 150 : SETTLE_MS)
    return () => window.clearTimeout(timer)
  }, [settled])

  function leave(kindId: string) {
    const kind = pebbleKinds.find((k) => k.id === kindId)
    if (!kind) return
    setPebbles((prev) => {
      const id = (prev.at(-1)?.id ?? -1) + 1
      const seen = prev.filter((p) => kind.reflections.includes(p.reflection)).length
      const next = { id, tone: kind.tone, reflection: kind.reflections[seen % kind.reflections.length] }
      // Once the water is full, the oldest pebble makes room for the newest.
      return [...prev, next].slice(-places.length)
    })
    setSettled(false)
    // Make sure the water is on screen before the pebble falls.
    waterRef.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
  }

  return (
    <div>
      <div
        ref={waterRef}
        aria-hidden="true"
        className="fuad-water relative mx-auto h-56 max-w-2xl scroll-mt-24 overflow-hidden rounded-3xl border border-border bg-card sm:h-80"
      >
        <div className="absolute inset-x-0 bottom-0 top-[34%] bg-linear-to-b from-mist/50 to-teal/45" />
        <div className="absolute inset-x-0 top-[34%] h-px bg-teal/30" />
        <div className="absolute -bottom-10 -left-[5%] h-20 w-[110%] rounded-[50%] bg-[#ece0c8]" />

        {pebbles.map((p) => {
          const [left, bottom, width, tilt] = places[p.id % places.length]
          return (
            <div key={p.id} className="absolute inset-y-0" style={{ left: `${left}%` }}>
              <span className="fuad-ripple absolute left-0 top-[34%] h-4 w-28 rounded-[50%] border border-teal/60" />
              <span className="fuad-ripple absolute left-0 top-[34%] h-4 w-28 rounded-[50%] border border-teal/40 [animation-delay:1.05s]" />
              <span className="fuad-pebble absolute left-0" style={{ bottom, width, height: width * 0.62 }}>
                <span
                  className={cn('block size-full rounded-[48%_52%_46%_54%/58%_54%_46%_42%] shadow-[0_5px_8px_-3px_rgba(35,55,79,0.35),inset_0_-6px_10px_rgba(35,55,79,0.22),inset_0_5px_8px_rgba(255,255,255,0.28)]', p.tone)}
                  style={{ transform: `rotate(${tilt}deg)` }}
                />
              </span>
            </div>
          )
        })}
      </div>

      <div aria-live="polite" className="mx-auto mt-6 flex min-h-20 sm:mt-8 max-w-xl items-center justify-center text-center">
        {latest && settled ? (
          <p key={latest.id} className="fuad-rise text-balance font-heading text-xl leading-relaxed text-navy">
            {latest.reflection}
          </p>
        ) : (
          !latest && <p className="text-muted-foreground">Choose one, and let the water hold it for a while.</p>
        )}
      </div>

      <ChoiceChips
        label="What’s something you’re carrying today?"
        options={pebbleKinds}
        onSelect={leave}
        disabled={!settled}
        mobile="stack"
        className="mt-4"
      />
      <p className="mt-6 text-center text-sm text-muted-foreground">
        Nothing is saved or shared. The pebbles are gone when you leave the page.
      </p>
    </div>
  )
}
