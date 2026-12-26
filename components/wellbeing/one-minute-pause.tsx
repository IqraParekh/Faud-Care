'use client'

import { useEffect, useRef, useState } from 'react'
import { Dialog } from '@base-ui/react/dialog'
import { X } from 'lucide-react'
import { cn } from '@/lib/utils'
import { ctaVariants, type CtaVariantProps } from '@/components/ui/cta'
import { setQuiet } from '@/lib/wellbeing/quiet'
import { breath, pauseLines } from '@/lib/wellbeing/content'

const CYCLE = breath.inSeconds + breath.outSeconds
const TOTAL = CYCLE * pauseLines.length

type Props = CtaVariantProps & {
  label?: string
  className?: string
}

/**
 * A button that opens a quiet, full-screen minute of guided breathing. No
 * sound, nothing recorded, and it can be left at any moment.
 */
export function OneMinutePause({ label = 'Take a 60-second pause', variant = 'outline', size = 'md', className }: Props) {
  const [open, setOpen] = useState(false)

  useEffect(() => {
    if (!open) return
    setQuiet(true)
    return () => setQuiet(false)
  }, [open])

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger className={cn(ctaVariants({ variant, size }), className)}>{label}</Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Popup
          aria-label="A 60-second pause"
          className="fixed inset-0 z-[110] flex flex-col items-center justify-center overflow-y-auto bg-navy px-6 py-20 text-center text-ivory outline-none transition-opacity duration-700 ease-out data-[ending-style]:opacity-0 data-[starting-style]:opacity-0"
        >
          <Dialog.Close
            aria-label="Leave the pause"
            className="absolute right-5 top-5 flex size-11 items-center justify-center rounded-full text-ivory/70 transition-colors duration-300 hover:bg-ivory/10 hover:text-ivory focus-visible:outline-2 focus-visible:outline-ivory"
          >
            <X className="size-5" aria-hidden="true" />
          </Dialog.Close>
          <Breathing />
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  )
}

/** Mounted only while the pause is open, so every pause starts fresh. */
function Breathing() {
  // Below zero is a short settling moment before the first breath.
  const [elapsed, setElapsed] = useState(-2.5)
  const continueRef = useRef<HTMLButtonElement>(null)
  const done = elapsed >= TOTAL

  useEffect(() => {
    if (done) return
    const startedAt = performance.now()
    const from = elapsed
    const timer = window.setInterval(() => setElapsed(from + (performance.now() - startedAt) / 1000), 200)
    return () => window.clearInterval(timer)
    // Runs once per pause; `elapsed` is only the starting point.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [done])

  useEffect(() => {
    if (done) continueRef.current?.focus()
  }, [done])

  if (done) {
    return (
      <div className="fuad-rise flex flex-col items-center gap-8">
        <p role="status" className="max-w-md text-balance font-heading text-3xl leading-snug sm:text-4xl">
          You made a little space for yourself.
        </p>
        <Dialog.Close ref={continueRef} className={cn(ctaVariants({ variant: 'outlineLight', size: 'md' }))}>
          Continue exploring
        </Dialog.Close>
      </div>
    )
  }

  const settling = elapsed < 0
  const cycle = Math.max(0, Math.floor(elapsed / CYCLE))
  const breathingIn = !settling && elapsed % CYCLE < breath.inSeconds

  return (
    <>
      <div className="relative flex size-64 items-center justify-center sm:size-80" aria-hidden="true">
        {[1, 0.8, 0.6].map((scale, i) => (
          <span
            key={scale}
            className={cn('fuad-breath absolute inset-0 rounded-full', ['bg-teal/15', 'bg-teal/25', 'bg-mist/30'][i])}
            style={{
              transform: `scale(${breathingIn ? scale : scale * 0.55})`,
              transitionDuration: `${breathingIn ? breath.inSeconds : breath.outSeconds}s`,
            }}
          />
        ))}
      </div>
      <p aria-live="polite" className="mt-10 font-heading text-2xl sm:text-3xl">
        {settling ? 'Get comfortable.' : breathingIn ? 'Breathe in…' : 'Breathe out…'}
      </p>
      <p key={settling ? 'settle' : cycle} className="fuad-rise mt-4 min-h-7 text-pretty text-ivory/75">
        {settling ? 'Breathe at your own pace. You can stop whenever you like.' : pauseLines[cycle]}
      </p>
      <div className="mt-10 h-px w-40 overflow-hidden bg-ivory/15" aria-hidden="true">
        <div
          className="h-full bg-ivory/50 transition-[width] duration-200 ease-linear"
          style={{ width: `${Math.max(0, (elapsed / TOTAL) * 100)}%` }}
        />
      </div>
    </>
  )
}
