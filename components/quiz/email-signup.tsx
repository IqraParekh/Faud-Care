'use client'

import { useActionState } from 'react'
import Link from 'next/link'
import { cn } from '@/lib/utils'
import { ctaVariants } from '@/components/ui/cta'
import { subscribeFromQuiz, type SignupState } from '@/app/(site)/quiz/actions'
import type { QuizUi } from '@/lib/quiz/types'

const initial: SignupState = { status: 'idle' }

export function EmailSignup({ ui, source }: { ui: QuizUi; source: string }) {
  const [state, action, pending] = useActionState(subscribeFromQuiz, initial)

  return (
    <section aria-labelledby="quiz-email-heading" className="rounded-3xl border border-border bg-card p-6 sm:p-8">
      <h2 id="quiz-email-heading" className="text-xl text-navy">
        {ui.emailHeading}
      </h2>
      <p className="mt-2 text-pretty text-sm leading-relaxed text-muted-foreground">{ui.emailBody}</p>

      {state.status === 'ok' ? (
        <p role="status" className="mt-5 font-medium text-sage">
          {ui.emailThanks}
        </p>
      ) : (
        <form action={action} className="mt-5 flex flex-col gap-3 sm:flex-row" noValidate>
          <input type="hidden" name="source" value={source} />
          {/* Bot trap: hidden from people and screen readers */}
          <div aria-hidden="true" className="absolute -left-[9999px]">
            <label>
              Website
              <input type="text" name="website" tabIndex={-1} autoComplete="off" />
            </label>
          </div>
          <div className="flex-1">
            <label htmlFor="quiz-email" className="sr-only">
              {ui.emailLabel}
            </label>
            <input
              id="quiz-email"
              name="email"
              type="email"
              inputMode="email"
              autoComplete="email"
              required
              placeholder={ui.emailLabel}
              aria-invalid={state.status === 'invalid'}
              aria-describedby={state.status === 'idle' ? undefined : 'quiz-email-msg'}
              className="h-12 w-full rounded-full border border-border bg-background px-5 text-base text-navy outline-none placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring/60"
            />
          </div>
          <button
            type="submit"
            disabled={pending}
            className={cn(ctaVariants({ variant: 'navy', size: 'md' }))}
          >
            {ui.emailButton}
          </button>
        </form>
      )}

      {(state.status === 'invalid' || state.status === 'error') && (
        <p id="quiz-email-msg" role="alert" className="mt-3 text-sm text-destructive">
          {state.status === 'invalid' ? ui.emailInvalid : ui.emailError}
        </p>
      )}

      <p className="mt-4 text-sm text-muted-foreground">
        <Link href="/privacy" className="inline-flex min-h-11 items-center underline underline-offset-2 hover:text-navy">
          {ui.privacyLink}
        </Link>
      </p>
    </section>
  )
}
