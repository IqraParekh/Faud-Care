'use client'

import { useRef, useState } from 'react'
import Link from 'next/link'
import { CheckCircle2, Loader2 } from 'lucide-react'
import { cn } from '@/lib/utils'
import { ctaVariants } from '@/components/ui/cta'

type Props = {
  /** Embeddable Google Form address (…/viewform?embedded=true) */
  src: string
  eventTitle: string
}

/**
 * Shows the Google Form inside the page. Submissions still go straight to
 * Google, so responses keep landing in the linked Google Sheet.
 *
 * A cross-origin iframe cannot be read, but it can be counted: the first load
 * is the empty form, and the next load is Google's "response recorded" page.
 * When that happens we swap it for a FUAD.Care confirmation message.
 * (This assumes a single-page form. For a multi-page form, set the form's
 * own confirmation message instead; see the notes in README.)
 */
export function RegistrationEmbed({ src, eventTitle }: Props) {
  const loads = useRef(0)
  const [ready, setReady] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [frameKey, setFrameKey] = useState(0)

  function handleLoad() {
    loads.current += 1
    setReady(true)
    if (loads.current >= 2) {
      setSubmitted(true)
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }

  function startAgain() {
    loads.current = 0
    setReady(false)
    setSubmitted(false)
    setFrameKey((k) => k + 1)
  }

  if (submitted) {
    return (
      <div
        role="status"
        className="flex flex-col items-center gap-5 rounded-3xl border border-sage/40 bg-card px-6 py-14 text-center sm:px-12"
      >
        <span className="flex size-14 items-center justify-center rounded-full bg-sage/15 text-sage">
          <CheckCircle2 className="size-8" aria-hidden="true" />
        </span>
        <h2 className="text-2xl text-navy sm:text-3xl">You&rsquo;re registered. Thank you!</h2>
        <p className="max-w-md text-pretty leading-relaxed text-muted-foreground">
          We&rsquo;ve received your registration for <strong className="text-navy">{eventTitle}</strong>. You’re Registered! 🤍

Thank you for registering for The Power of the Pause.

Your spot is reserved for our online session on 12 December at 4:30 PM, in shā Allah.

━━━━━━━━━━━━━━━━━━
JOIN THE FUAD CHANNEL
━━━━━━━━━━━━━━━━━━

Join our WhatsApp Channel to receive webinar updates and stay connected with FUAD:

👉 https://whatsapp.com/channel/0029Vb9ZBgoCBtx5ymITyy3H

━━━━━━━━━━━━━━━━━━
SUPPORT FUAD
━━━━━━━━━━━━━━━━━━

This session is completely FREE and open to everyone.

If you would like to support our initiative and help us continue creating meaningful spaces like this, you may contribute any amount you feel comfortable with.

There is no fixed fee and no obligation to contribute. Your presence, participation, and even sharing this initiative with someone who may benefit are valuable forms of support.

Support details:
FUAD
Meezan Bank 
01130115981195
PK85MEZN0001130115981195
We look forward to having you with us. 🌿

12 December 2026 | 4:30 PM | Online
FUAD, we&rsquo;ll get in touch with you.
        </p>
        <div className="mt-2 flex flex-col gap-3 sm:flex-row">
          <Link href="/events" className={cn(ctaVariants({ variant: 'primary', size: 'md' }))}>
            Back to events
          </Link>
          <button
            type="button"
            onClick={startAgain}
            className={cn(ctaVariants({ variant: 'outline', size: 'md' }))}
          >
            Register someone else
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="relative overflow-hidden rounded-3xl border border-border bg-card">
      {!ready && (
        <div
          className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 bg-card text-sm text-muted-foreground"
          aria-live="polite"
        >
          <Loader2 className="size-6 animate-spin text-sage" aria-hidden="true" />
          Loading registration form&hellip;
        </div>
      )}
      <iframe
        key={frameKey}
        src={src}
        title={`Registration form: ${eventTitle}`}
        onLoad={handleLoad}
        className="block w-full border-0"
        style={{ height: 'max(900px, 92vh)' }}
        loading="eager"
        referrerPolicy="strict-origin-when-cross-origin"
      >
        Loading&hellip;
      </iframe>
    </div>
  )
}
