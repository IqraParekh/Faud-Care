'use client'

import { useEffect, useRef, useState } from 'react'
import dynamic from 'next/dynamic'
import { cn } from '@/lib/utils'
import { ctaVariants, type CtaVariantProps } from '@/components/ui/cta'

const loadDialog = () => import('@/components/wellbeing/pause-dialog')
const PauseDialog = dynamic(loadDialog, { ssr: false })

type Props = CtaVariantProps & {
  label?: string
  className?: string
}

/**
 * A button that opens a quiet, full-screen minute of guided breathing. No
 * sound, nothing recorded, and it can be left at any moment.
 */
export function OneMinutePause({ label = 'Take a 60-second pause', variant = 'outline', size = 'md', className }: Props) {
  const [ready, setReady] = useState(false)
  const [open, setOpen] = useState(false)
  const buttonRef = useRef<HTMLButtonElement>(null)

  // Fetched once the page has settled, so the pause opens at once when tapped.
  useEffect(() => {
    const timer = window.setTimeout(() => loadDialog().catch(() => {}), 3000)
    return () => window.clearTimeout(timer)
  }, [])

  async function begin() {
    try {
      await loadDialog()
      setReady(true)
      setOpen(true)
    } catch {
      // Offline or interrupted: the button simply stays, ready to try again.
    }
  }

  return (
    <>
      <button ref={buttonRef} type="button" onClick={begin} className={cn(ctaVariants({ variant, size }), className)}>
        {label}
      </button>
      {ready && <PauseDialog open={open} onOpenChange={setOpen} returnFocus={buttonRef} />}
    </>
  )
}
