'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { Download, HeartHandshake, Lightbulb, Link2, Share2, Sparkles, Telescope } from 'lucide-react'
import { cn } from '@/lib/utils'
import { siteConfig } from '@/lib/site-config'
import { ctaVariants } from '@/components/ui/cta'
import { BookingButton } from '@/components/booking-button'
import { EmailSignup } from '@/components/quiz/email-signup'
import { OneMinutePause } from '@/components/wellbeing/one-minute-pause'
import { RelatedReflection } from '@/components/quiz/related-reflection'
import { track } from '@/lib/quiz/analytics'
import { comboSlug, fillTemplate, shortName, tieHeading } from '@/lib/quiz/scoring'
import type { ResolvedQuiz } from '@/lib/quiz/types'
import type { RelatedReading } from '@/lib/wellbeing/related'

type Props = {
  quiz: ResolvedQuiz
  /** Winning type slugs, in A–D order. One item = a clear result; more = a tie. */
  typeSlugs: string[]
  /** 'fresh' = just finished in this browser; 'shared' = opened from a result link. */
  mode: 'fresh' | 'shared'
  /** Show the gentle support message above the result (never stored or sent). */
  showSupport?: boolean
  onRetake?: () => void
  /** Something on this site to read next. */
  related: RelatedReading
}

export function QuizResult({ quiz, typeSlugs, mode, showSupport = false, onRetake, related }: Props) {
  const { ui, copy } = quiz
  const topRef = useRef<HTMLDivElement>(null)
  const headingRef = useRef<HTMLHeadingElement>(null)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (mode !== 'fresh') return
    headingRef.current?.focus({ preventScroll: true })
    // Start at the very top, so a support message is never scrolled past.
    topRef.current?.scrollIntoView({ block: 'start' })
  }, [mode])

  const results = typeSlugs.map((s) => copy.results[s]).filter(Boolean)
  const multiple = results.length > 1
  const heading = multiple ? tieHeading(results.map(shortName), ui as { tieTwo: string; tieMany: string }) : results[0]?.name

  const combo = comboSlug(typeSlugs)
  const resultPath = `/quiz/${quiz.slug}/${combo}`
  const shareUrl = `${siteConfig.url}${resultPath}?utm_source=share&utm_medium=result&utm_campaign=${quiz.slug}`

  async function onShare() {
    track('quiz_share', { quiz: quiz.slug, method: 'link' })
    const data = { title: heading, text: copy.title, url: shareUrl }
    try {
      if (typeof navigator.share === 'function') {
        await navigator.share(data)
        return
      }
      await navigator.clipboard.writeText(shareUrl)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2500)
    } catch {
      // Sharing was cancelled, or the browser blocked it. Nothing to do.
    }
  }

  const click = (button: string) => () => track('quiz_click', { quiz: quiz.slug, button })

  return (
    <div ref={topRef} className="flex scroll-mt-24 flex-col gap-8">
      {showSupport && (
        <section
          aria-label="Support"
          className="flex flex-col gap-4 rounded-3xl border border-beige bg-beige/30 p-6 sm:p-7"
        >
          <div className="flex items-start gap-3">
            <HeartHandshake className="mt-0.5 size-6 shrink-0 text-sage" aria-hidden="true" />
            <p className="text-pretty leading-relaxed text-navy">{copy.checkIn.support.text}</p>
          </div>
          {copy.checkIn.support.helpline && (
            <p className="whitespace-pre-line text-pretty rounded-2xl bg-card px-4 py-3 text-sm leading-relaxed text-navy">
              {copy.checkIn.support.helpline}
            </p>
          )}
          <span className="w-fit" onClickCapture={click('support')}>
            <BookingButton label={copy.checkIn.support.ctaLabel} variant="navy" size="sm" />
          </span>
        </section>
      )}

      {mode === 'shared' && (
        <p className="text-pretty rounded-2xl bg-secondary/50 px-5 py-4 text-sm text-navy">{ui.sharedIntro}</p>
      )}

      <article className="fuad-rise flex flex-col gap-6 overflow-hidden rounded-3xl border border-border bg-card p-6 sm:p-9">
        <header className="relative -mx-6 -mt-6 flex flex-col gap-3 overflow-hidden bg-navy px-6 pb-9 pt-10 sm:-mx-9 sm:-mt-9 sm:px-9 sm:pb-11 sm:pt-12">
          <span aria-hidden="true" className="absolute -right-14 -top-16 size-52 rounded-full border border-ivory/10" />
          <span aria-hidden="true" className="absolute -right-4 -top-6 size-32 rounded-full bg-sage/25" />
          <span className="relative flex items-center gap-2 text-[13px] font-medium uppercase tracking-[0.22em] text-mist">
            <span className="h-px w-6 bg-mist/60" aria-hidden="true" />
            {ui.resultEyebrow} · {copy.shortTitle}
          </span>
          <h1
            ref={headingRef}
            tabIndex={-1}
            className="text-balance relative text-3xl leading-[1.15] text-ivory outline-none sm:text-4xl"
          >
            {heading}
          </h1>
        </header>

        {results.map((r, i) => (
          <div key={typeSlugs[i]} className={cn('flex flex-col gap-5', i > 0 && 'border-t border-border pt-6')}>
            {multiple ? (
              <h2 className="text-2xl text-navy">{r.name}</h2>
            ) : null}
            <p className="text-pretty text-lg leading-relaxed text-navy/85">{r.summary}</p>

            <dl className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl bg-sage/10 p-5">
                <dt className="flex items-center gap-2 text-sm font-semibold text-navy">
                  <Sparkles className="size-4 text-sage" aria-hidden="true" />
                  {ui.yourStrength}
                </dt>
                <dd className="mt-2 text-pretty text-sm leading-relaxed text-navy/80">{r.strength}</dd>
              </div>
              <div className="rounded-2xl bg-beige/30 p-5">
                <dt className="flex items-center gap-2 text-sm font-semibold text-navy">
                  <Telescope className="size-4 text-teal" aria-hidden="true" />
                  {ui.yourBlindSpot}
                </dt>
                <dd className="mt-2 text-pretty text-sm leading-relaxed text-navy/80">{r.blindSpot}</dd>
              </div>
            </dl>

            <div className="rounded-2xl border border-sage/40 p-5">
              <p className="flex items-center gap-2 text-sm font-semibold text-navy">
                <Lightbulb className="size-4 text-sage" aria-hidden="true" />
                {ui.tryThis}
              </p>
              <p className="mt-2 text-pretty leading-relaxed text-navy/85">{r.tryThis}</p>
            </div>

            {quiz.showReflections && r.reflection && (
              <blockquote className="border-l-2 border-sage/60 pl-4 text-pretty text-sm italic leading-relaxed text-muted-foreground">
                <span className="sr-only">{ui.reflection}: </span>
                {r.reflection}
              </blockquote>
            )}
          </div>
        ))}

        <div className="flex flex-col items-start gap-4 border-t border-border pt-6">
          <p className="text-pretty leading-relaxed text-navy/85">{copy.closing.text}</p>
          <Link
            href={copy.closing.ctaHref}
            onClick={click('explore_fuad')}
            className={cn(ctaVariants({ variant: 'outline', size: 'sm' }))}
          >
            {copy.closing.ctaLabel}
          </Link>
        </div>
      </article>

      <div className="text-center">
        <p className="text-balance font-heading text-lg text-navy">{ui.startingPoint}</p>
        <p className="mt-2 text-pretty text-sm leading-relaxed text-muted-foreground">{ui.disclaimer}</p>
      </div>

      <section aria-labelledby="quiz-next-heading" className="flex flex-col gap-5 py-4">
        <div>
          <h2 id="quiz-next-heading" className="text-xl text-navy">
            {mode === 'shared' ? ui.sharedIntro : ui.nextHeading}
          </h2>
          {mode === 'fresh' && <p className="mt-1 text-sm text-muted-foreground">{ui.nextNote}</p>}
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
          {mode === 'shared' && (
            <Link
              href={`/quiz/${quiz.slug}`}
              onClick={click('take_this')}
              className={cn(ctaVariants({ variant: 'primary', size: 'md' }))}
            >
              {ui.takeThis}
            </Link>
          )}
          <RelatedReflection label={ui.nextReflection} theme={related.theme} onOpen={click('reflection')} />
          {quiz.otherSlug && (
            <Link
              href={`/quiz/${quiz.otherSlug}`}
              onClick={click('take_other')}
              className={cn(ctaVariants({ variant: 'outline', size: 'md' }))}
            >
              {ui.takeOther}
            </Link>
          )}
          <Link
            href="/support"
            onClick={click('support')}
            className={cn(ctaVariants({ variant: 'outline', size: 'md' }))}
          >
            {ui.nextSupport}
          </Link>
          <span onClickCapture={click('pause')} className="contents">
            <OneMinutePause label={ui.nextPause} />
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-x-6 gap-y-1">
          {mode === 'fresh' && (
            <button
              type="button"
              onClick={() => {
                track('quiz_click', { quiz: quiz.slug, button: 'retake' })
                onRetake?.()
              }}
              className={cn(ctaVariants({ variant: 'ghost', size: 'sm' }), 'px-0')}
            >
              {ui.retake}
            </button>
          )}
          <Link
            href={related.href}
            onClick={click('read')}
            className={cn(ctaVariants({ variant: 'ghost', size: 'sm' }), 'px-0')}
          >
            {related.href.startsWith('/services/') ? fillTemplate(ui.nextRead, { title: related.title }) : related.title}
          </Link>
          <Link
            href="/events"
            onClick={click('workshops')}
            className={cn(ctaVariants({ variant: 'ghost', size: 'sm' }), 'px-0')}
          >
            {ui.exploreWorkshops}
          </Link>
          <span onClickCapture={click('book_session')} className="contents">
            <BookingButton label={ui.bookSession} variant="ghost" size="sm" className="px-0" showIcon={false} hideFallbackNote />
          </span>
        </div>
      </section>

      <section aria-labelledby="quiz-share-heading" className="rounded-3xl border border-border bg-card p-6 sm:p-8">
        <h2 id="quiz-share-heading" className="text-xl text-navy">
          {ui.shareHeading}
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">{ui.shareNote}</p>
        <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
          <button type="button" onClick={onShare} className={cn(ctaVariants({ variant: 'primary', size: 'sm' }))}>
            {copied ? <Link2 className="size-4" aria-hidden="true" /> : <Share2 className="size-4" aria-hidden="true" />}
            {copied ? ui.copied : ui.shareLink}
          </button>
          <a
            href={`${resultPath}/image?format=post&download=1`}
            download
            onClick={() => track('quiz_share', { quiz: quiz.slug, method: 'download_post' })}
            className={cn(ctaVariants({ variant: 'outline', size: 'sm' }))}
          >
            <Download className="size-4" aria-hidden="true" />
            {ui.downloadPost}
          </a>
          <a
            href={`${resultPath}/image?format=story&download=1`}
            download
            onClick={() => track('quiz_share', { quiz: quiz.slug, method: 'download_story' })}
            className={cn(ctaVariants({ variant: 'outline', size: 'sm' }))}
          >
            <Download className="size-4" aria-hidden="true" />
            {ui.downloadStory}
          </a>
        </div>
        <span aria-live="polite" className="sr-only">
          {copied ? ui.copied : ''}
        </span>
      </section>

      {quiz.emailSignup && <EmailSignup ui={ui} source={quiz.slug} />}
    </div>
  )
}
