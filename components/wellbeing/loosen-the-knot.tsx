'use client'

import { useEffect, useRef, useState } from 'react'
import { cn } from '@/lib/utils'
import { ctaVariants } from '@/components/ui/cta'
import { ChoiceChips } from '@/components/wellbeing/choice-chips'
import { drawThread, prefersStillness, whileVisible } from '@/lib/wellbeing/thread'
import { tangles } from '@/lib/wellbeing/content'

/** Holding the button all the way loosens the knot in about this long. */
const HOLD_SECONDS = 6

type Stage = 'start' | 'going' | 'giving' | 'open'

const lines: Record<Exclude<Stage, 'open'>, string> = {
  start: 'Take your time. There’s no rush.',
  going: 'Slowly. That’s it.',
  giving: 'It’s giving a little.',
}

/**
 * "Loosen the knot": choose what feels tangled, then press and hold (or tap,
 * or use the keyboard) until it opens. Nothing is typed, saved or sent.
 */
export function LoosenTheKnot() {
  const [tangleId, setTangleId] = useState(tangles[0].id)
  const [stage, setStage] = useState<Stage>('start')
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const playRef = useRef<HTMLDivElement>(null)
  /** Live values for the drawing loop, kept out of React so it stays smooth. */
  const knot = useRef({ goal: 0, at: 0, held: false, open: false, openedAt: 0, openAtPress: false, color: tangles[0].color })
  const tangle = tangles.find((t) => t.id === tangleId) ?? tangles[0]

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const still = prefersStillness()

    const stop = whileVisible(canvas, (now, dt) => {
      const k = knot.current
      if (k.held && !k.open) k.goal = Math.min(1, k.goal + dt / HOLD_SECONDS)
      k.at += (k.goal - k.at) * Math.min(1, dt * (still ? 60 : 2.8))
      if (!k.open) {
        if (k.at > 0.985) {
          k.open = true
          k.held = false
          k.openedAt = now
          setStage('open')
        } else if (k.goal > 0) {
          setStage(k.at > 0.55 ? 'giving' : 'going')
        }
      }
      drawThread(canvas, { knotted: 1 - k.at, time: still ? 0 : now / 1000, color: k.color })
    })

    const release = () => {
      knot.current.held = false
    }
    const events = ['pointerup', 'pointercancel', 'blur'] as const
    events.forEach((e) => window.addEventListener(e, release))
    return () => {
      stop()
      events.forEach((e) => window.removeEventListener(e, release))
    }
  }, [])

  function choose(id: string) {
    const next = tangles.find((t) => t.id === id) ?? tangles[0]
    Object.assign(knot.current, { goal: 0, held: false, open: false, color: next.color })
    setTangleId(next.id)
    setStage('start')
    // Bring the thread, its words and the button on screen together.
    playRef.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
  }

  function press() {
    const k = knot.current
    // Quick extra taps must not skip the reflection that has just appeared.
    k.openAtPress = k.open && performance.now() - k.openedAt > 1200
    if (k.open) return
    k.held = true
    k.goal = Math.min(1, k.goal + 0.09)
  }

  function click(fromKeyboard: boolean) {
    const k = knot.current
    if (k.open) {
      // The press that finished this knot must not also start the next one.
      if (fromKeyboard ? performance.now() - k.openedAt > 1200 : k.openAtPress) choose(tangles[(tangles.indexOf(tangle) + 1) % tangles.length].id)
    } else if (fromKeyboard) {
      k.goal = Math.min(1, k.goal + 0.2)
    }
  }

  return (
    <div className="flex flex-col items-center">
      <ChoiceChips
        label="What’s feeling tangled today?"
        options={tangles}
        selected={tangleId}
        onSelect={choose}
        mobile="grid"
        className="w-full"
      />

      <div ref={playRef} className="flex scroll-mb-6 scroll-mt-20 flex-col items-center">
      {/* Runs edge to edge. Holding the thread itself works too; the button does the same for everyone. */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        onPointerDown={press}
        onContextMenu={(e) => e.preventDefault()}
        className="fuad-hold mt-4 block h-56 w-screen cursor-pointer touch-pan-y sm:h-72"
      />

      <div aria-live="polite" className="flex min-h-24 max-w-md items-center justify-center text-center">
        <p
          key={`${tangleId}-${stage}`}
          className={cn(
            'fuad-rise text-balance',
            stage === 'open' ? 'font-heading text-xl leading-relaxed text-navy sm:text-2xl' : 'text-muted-foreground',
          )}
        >
          {stage === 'open' ? tangle.reflection : lines[stage]}
        </p>
      </div>

      <button
        type="button"
        onPointerDown={press}
        onClick={(e) => click(e.detail === 0)}
        onContextMenu={(e) => e.preventDefault()}
        className={cn(ctaVariants({ variant: 'navy', size: 'lg' }), 'fuad-hold mt-4 w-full max-w-xs')}
      >
        {stage === 'open' ? 'Loosen another' : 'Press and hold'}
      </button>
      </div>
      <p className="mt-5 text-center text-sm text-muted-foreground">Nothing you choose here is saved or shared.</p>
    </div>
  )
}
