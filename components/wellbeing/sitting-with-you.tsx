'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { cn } from '@/lib/utils'
import { ctaVariants } from '@/components/ui/cta'
import { OneMinutePause } from '@/components/wellbeing/one-minute-pause'
import { drawThread, prefersStillness, whileVisible } from '@/lib/wellbeing/thread'
import { setQuiet } from '@/lib/wellbeing/quiet'
import { tangles, type TangleId } from '@/lib/wellbeing/content'
import type { ExploreLink } from '@/lib/wellbeing/discover'

/** Holding the button all the way loosens the knot in about this long. */
const HOLD_SECONDS = 5
/** "Tap instead" opens it in this many taps. */
const TAPS = 4

type Stage =
  | 'ask' // nothing chosen: a calm line
  | 'heard' // chosen: the thread gathers and FUAD answers
  | 'loosen' // hold, or tap, to loosen it
  | 'open' // loosened

/**
 * "What's sitting with you today?" A visitor chooses; the thread, the colour of
 * the room and the words respond. They can then loosen the knot, or explore.
 *
 * The choice lives only in this component's memory: it is never saved, sent,
 * put in the URL, or passed to analytics or Meta.
 */
export function SittingWithYou({ explore }: { explore: Record<TangleId, ExploreLink> }) {
  const [tangleId, setTangleId] = useState<TangleId | null>(null)
  const [stage, setStage] = useState<Stage>('ask')
  const [halfway, setHalfway] = useState(false)
  const [tapped, setTapped] = useState(false)
  /** False until the holding finger has lifted, so letting go can't press what appears beneath it. */
  const [settled, setSettled] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)
  const choicesRef = useRef<HTMLDivElement>(null)
  const playRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const fillRef = useRef<HTMLSpanElement>(null)
  const holdRef = useRef<HTMLButtonElement>(null)
  /** Live values for the drawing loop, kept out of React so it stays smooth. */
  const knot = useRef({ tied: 0, at: 0, color: '#82957f', active: false, held: false, progress: 0 })
  const tangle = tangles.find((t) => t.id === tangleId)

  useEffect(() => {
    const canvas = canvasRef.current
    const area = playRef.current
    if (!canvas || !area) return
    const still = prefersStillness()

    // The whole area, not just the thread, so the buttons always work even with the thread scrolled away.
    const stop = whileVisible(area, (now, dt) => {
      const k = knot.current
      if (k.active) {
        if (k.held) k.progress = Math.min(1, k.progress + dt / HOLD_SECONDS)
        k.tied = 1 - k.progress
        fillRef.current?.style.setProperty('transform', `scaleX(${k.progress})`)
        if (k.progress > 0.5) setHalfway(true)
      }
      k.at += (k.tied - k.at) * Math.min(1, dt * (still ? 60 : 2.6))
      if (k.active && k.progress >= 1 && k.at < 0.03) {
        k.active = false
        setStage('open')
      }
      drawThread(canvas, { knotted: k.at, time: still ? 0 : now / 1000, color: k.color })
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

  // While someone is part-way through, nothing else (the webinar popup) may interrupt.
  useEffect(() => {
    const root = rootRef.current
    if (!root || stage === 'ask') return
    const observer = new IntersectionObserver((entries) => setQuiet(entries[entries.length - 1].isIntersecting))
    observer.observe(root)
    return () => {
      observer.disconnect()
      setQuiet(false)
    }
  }, [stage])

  useEffect(() => {
    setSettled(false)
    if (stage !== 'open') return
    let timer = window.setTimeout(() => setSettled(true), knot.current.held ? 5000 : 500)
    const lifted = () => {
      window.clearTimeout(timer)
      timer = window.setTimeout(() => setSettled(true), 500)
    }
    window.addEventListener('pointerup', lifted)
    window.addEventListener('pointercancel', lifted)
    return () => {
      window.clearTimeout(timer)
      window.removeEventListener('pointerup', lifted)
      window.removeEventListener('pointercancel', lifted)
    }
  }, [stage])

  function bringIntoView() {
    window.requestAnimationFrame(() =>
      playRef.current?.scrollIntoView({ block: 'nearest', behavior: prefersStillness() ? 'auto' : 'smooth' }),
    )
  }

  function choose(id: TangleId) {
    const next = tangles.find((t) => t.id === id) ?? tangles[0]
    Object.assign(knot.current, { tied: 1, color: next.color, active: false, held: false, progress: 0 })
    setTangleId(next.id)
    setStage('heard')
    setHalfway(false)
    setTapped(false)
    bringIntoView()
  }

  function begin() {
    Object.assign(knot.current, { active: true, held: false, progress: 0 })
    setStage('loosen')
    window.requestAnimationFrame(() => holdRef.current?.focus({ preventScroll: true }))
    bringIntoView()
  }

  function again() {
    Object.assign(knot.current, { tied: 0, held: false, progress: 0 })
    setTangleId(null)
    setStage('ask')
    choicesRef.current?.scrollIntoView({ block: 'nearest', behavior: prefersStillness() ? 'auto' : 'smooth' })
  }

  function press() {
    if (knot.current.active) knot.current.held = true
  }

  function tap() {
    const k = knot.current
    if (!k.active) return
    k.progress = Math.min(1, k.progress + 1 / TAPS)
    setTapped(true)
  }

  return (
    <div ref={rootRef} data-tone={tangleId ?? undefined} className="fuad-room scroll-mt-24">
      <div ref={choicesRef} role="group" aria-label="What’s sitting with you today?" className="scroll-mt-24 mx-auto grid max-w-3xl grid-cols-2 gap-3 px-5 sm:px-8 lg:grid-cols-4">
        {tangles.map((t) => (
          <button
            key={t.id}
            type="button"
            aria-pressed={tangleId === t.id}
            onClick={() => choose(t.id)}
            className={cn(
              'flex min-h-20 items-center justify-center rounded-3xl border px-3 py-4 text-center font-heading text-lg leading-snug outline-none transition-all duration-700 ease-out active:scale-[0.98] focus-visible:ring-2 focus-visible:ring-navy/50 focus-visible:ring-offset-2 focus-visible:ring-offset-background',
              tangleId === t.id
                ? 'border-navy bg-navy text-ivory'
                : 'border-border bg-card text-navy shadow-[0_14px_30px_-26px_rgba(35,55,79,0.6)] hover:border-sage/60',
              tangleId && tangleId !== t.id && 'opacity-70',
            )}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div ref={playRef} className="scroll-mb-5 scroll-mt-20">
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          onPointerDown={press}
          onContextMenu={(e) => e.preventDefault()}
          className={cn('fuad-hold mt-2 block h-44 w-full touch-pan-y sm:h-60', stage === 'loosen' && 'cursor-pointer')}
        />

        <div
          className={cn(
            'mx-auto flex max-w-md flex-col items-center px-5 text-center',
            stage !== 'ask' && 'min-h-[17.5rem] sm:min-h-64',
          )}
        >
          <div aria-live="polite" className={cn('flex items-center justify-center', stage !== 'ask' && 'min-h-20')}>
            {stage === 'ask' && <p className="text-balance text-muted-foreground">Choose whatever feels closest. There’s no right answer.</p>}
            {stage === 'heard' && tangle && (
              <p key={tangle.id} className="fuad-rise text-balance font-heading text-2xl leading-snug text-navy">
                {tangle.response}
              </p>
            )}
            {stage === 'loosen' && (
              <p key={String(halfway)} className="fuad-rise text-lg text-navy/80">
                {halfway ? 'It’s giving a little.' : 'Loosen it slowly. There’s no rush.'}
              </p>
            )}
            {stage === 'open' && tangle && (
              <p className="fuad-rise text-balance font-heading text-2xl leading-snug text-navy">{tangle.reflection}</p>
            )}
          </div>

          {stage === 'heard' && tangle && (
            <div key={tangle.id} className="fuad-rise mt-4 flex w-full flex-col items-center gap-2 [animation-delay:350ms]">
              <button type="button" onClick={begin} className={cn(ctaVariants({ variant: 'navy', size: 'lg' }), 'w-full max-w-xs')}>
                Take a moment
                <ArrowRight className="size-4" aria-hidden="true" />
              </button>
              <ExploreFrom link={explore[tangle.id]} />
            </div>
          )}

          {stage === 'loosen' && (
            <div className="mt-4 flex w-full flex-col items-center gap-2">
              <button
                ref={holdRef}
                type="button"
                onPointerDown={press}
                // Keyboards and screen readers send a click with no pointer: treat it as a tap.
                onClick={(e) => e.detail === 0 && tap()}
                onContextMenu={(e) => e.preventDefault()}
                className={cn(ctaVariants({ variant: 'navy', size: 'lg' }), 'fuad-hold relative h-16 touch-none w-full max-w-xs overflow-hidden')}
              >
                <span ref={fillRef} aria-hidden="true" style={{ transform: 'scaleX(0)' }} className="absolute inset-0 origin-left bg-teal/65" />
                <span className="relative pointer-coarse:hidden">Click &amp; hold</span>
                <span className="relative hidden pointer-coarse:inline">Touch &amp; hold</span>
              </button>
              <button type="button" onClick={tap} className={cn(ctaVariants({ variant: 'ghost', size: 'md' }), 'underline decoration-sage/60 underline-offset-4')}>
                {tapped ? 'Tap again' : 'Tap instead'}
              </button>
            </div>
          )}

          {stage === 'open' && tangle && (
            <div
              className={cn(
                'fuad-rise mt-4 flex w-full flex-col items-center gap-2 [animation-delay:500ms]',
                !settled && 'pointer-events-none',
              )}
            >
              <button type="button" onClick={again} className={cn(ctaVariants({ variant: 'navy', size: 'lg' }), 'w-full max-w-xs')}>
                Loosen another
              </button>
              <OneMinutePause variant="outline" size="md" className="w-full max-w-xs" />
              <ExploreFrom link={explore[tangle.id]} />
            </div>
          )}
        </div>
      </div>

      <p className="mx-auto mt-4 max-w-md text-pretty px-5 text-center text-sm leading-relaxed text-muted-foreground">
        {stage === 'ask' ? (
          'Just for you. Nothing you choose here is saved or shared.'
        ) : (
          <>
            Nothing here is saved or shared. If you feel unsafe or in crisis, please contact your local emergency services or
            someone you trust now.
          </>
        )}
      </p>
    </div>
  )
}

function ExploreFrom({ link }: { link: ExploreLink }) {
  return (
    <Link
      href={link.href}
      className="group flex min-h-14 flex-col items-center justify-center rounded-2xl px-4 py-2 outline-none focus-visible:ring-2 focus-visible:ring-navy/50"
    >
      <span className="inline-flex items-center gap-2 text-[15px] font-medium text-navy">
        Explore something that may help
        <ArrowRight className="size-4 transition-transform duration-500 group-hover:translate-x-0.5" aria-hidden="true" />
      </span>
      <span className="text-balance text-sm text-muted-foreground">{link.note}</span>
    </Link>
  )
}
