'use client'

import { useEffect, useRef, useState } from 'react'
import { cn } from '@/lib/utils'
import { ctaVariants } from '@/components/ui/cta'
import { QuizResult } from '@/components/quiz/quiz-result'
import { track } from '@/lib/quiz/analytics'
import { comboSlug, fillTemplate, quizMinutes, shuffleIndexes, winningLetters } from '@/lib/quiz/scoring'
import type { Letter, ResolvedQuiz } from '@/lib/quiz/types'
import type { RelatedReading } from '@/lib/wellbeing/related'

type Step = 'start' | number | 'checkin' | 'result'

/**
 * The whole quiz in one client component: start page, one question per
 * screen, the unscored check-in, then the result. Every answer lives only in
 * this component's memory. Nothing is saved, sent or put in the URL; when the
 * result appears the address bar is switched to the shareable result link
 * (which contains the result only, never the answers).
 */
export function QuizRunner({ quiz, related }: { quiz: ResolvedQuiz; related: RelatedReading }) {
  const { copy, ui } = quiz
  const total = copy.questions.length

  const [step, setStep] = useState<Step>('start')
  const [answers, setAnswers] = useState<(Letter | null)[]>(() => Array(total).fill(null))
  const [orders, setOrders] = useState<number[][]>([])
  const [checkIn, setCheckIn] = useState<number | null>(null)
  const [resultTypes, setResultTypes] = useState<string[]>([])

  const headingRef = useRef<HTMLHeadingElement>(null)
  const topRef = useRef<HTMLDivElement>(null)
  const firstRender = useRef(true)

  // Move focus to the new screen's heading (keyboard + screen reader friendly).
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false
      return
    }
    headingRef.current?.focus({ preventScroll: true })
    topRef.current?.scrollIntoView({ block: 'start', behavior: 'smooth' })
  }, [step])

  function start() {
    // Shuffled here, on click, so server and browser HTML always match.
    setOrders(copy.questions.map((q) => shuffleIndexes(q.options.length)))
    setAnswers(Array(total).fill(null))
    setCheckIn(null)
    track('quiz_start', { quiz: quiz.slug })
    track('quiz_question', { quiz: quiz.slug, q: 1 })
    setStep(0)
  }

  function goTo(next: Step) {
    if (typeof next === 'number') track('quiz_question', { quiz: quiz.slug, q: next + 1 })
    if (next === 'checkin') track('quiz_question', { quiz: quiz.slug, q: 'checkin' })
    setStep(next)
  }

  function finish() {
    const letters = winningLetters(answers)
    const slugs = letters
      .map((l) => quiz.types.find((t) => t.letter === l)?.slug)
      .filter((s): s is string => Boolean(s))
    setResultTypes(slugs)
    track('quiz_complete', { quiz: quiz.slug, result: comboSlug(slugs) })
    // Swap the address for the shareable result link, without reloading and
    // without adding a history entry.
    window.history.replaceState(null, '', `/quiz/${quiz.slug}/${comboSlug(slugs)}`)
    setStep('result')
  }

  function retake() {
    window.history.replaceState(null, '', `/quiz/${quiz.slug}`)
    setAnswers(Array(total).fill(null))
    setCheckIn(null)
    setResultTypes([])
    setStep('start')
  }

  // ---------- result ----------
  if (step === 'result') {
    return (
      <QuizResult
        quiz={quiz}
        typeSlugs={resultTypes}
        mode="fresh"
        showSupport={checkIn !== null && quiz.supportOnAnswers.includes(checkIn)}
        onRetake={retake}
        related={related}
      />
    )
  }

  // ---------- start ----------
  if (step === 'start') {
    return (
      <div ref={topRef} className="fuad-rise flex scroll-mt-24 flex-col gap-6 rounded-3xl border border-border bg-card p-6 sm:p-10">
        <span className="flex items-center gap-2 text-[13px] font-medium uppercase tracking-[0.22em] text-sage">
          <span className="h-px w-6 bg-sage/60" aria-hidden="true" />
          Fuad
        </span>
        <h1
          ref={headingRef}
          tabIndex={-1}
          className="text-balance text-3xl leading-[1.15] text-navy outline-none sm:text-4xl"
        >
          {copy.title}
        </h1>
        <p className="text-pretty text-lg leading-relaxed text-muted-foreground">{copy.intro}</p>
        <p className="text-sm font-medium text-navy/80">
          {fillTemplate(ui.lengthNote, { total, minutes: quizMinutes(total) })}
        </p>
        {quiz.emailSignup && <p className="text-pretty text-sm text-muted-foreground">{ui.startEmailNote}</p>}
        <p className="text-pretty rounded-2xl bg-secondary/50 px-5 py-4 text-sm leading-relaxed text-navy">
          {ui.disclaimer}
        </p>
        <button
          type="button"
          onClick={start}
          className={cn(ctaVariants({ variant: 'primary', size: 'lg' }), 'w-full sm:w-fit')}
        >
          {ui.startButton}
        </button>
      </div>
    )
  }

  // ---------- question / check-in ----------
  const isCheckIn = step === 'checkin'
  const index = isCheckIn ? total : step
  const stepsTotal = total + 1
  const percent = Math.round((index / stepsTotal) * 100)

  const questionText = isCheckIn ? copy.checkIn.question : copy.questions[index].text
  const options: { key: string; text: string; selected: boolean; onSelect: () => void }[] = isCheckIn
    ? copy.checkIn.options.map((text, i) => ({
        key: String(i),
        text,
        selected: checkIn === i,
        onSelect: () => setCheckIn(i),
      }))
    : (orders[index] ?? copy.questions[index].options.map((_, i) => i)).map((optIndex) => {
        const opt = copy.questions[index].options[optIndex]
        return {
          key: opt.letter, // the letter is never rendered
          text: opt.text,
          selected: answers[index] === opt.letter,
          onSelect: () =>
            setAnswers((prev) => {
              const next = [...prev]
              next[index] = opt.letter
              return next
            }),
        }
      })

  const canContinue = isCheckIn ? checkIn !== null : answers[index] !== null
  const label = isCheckIn ? ui.checkInLabel : fillTemplate(ui.questionOf, { n: index + 1, total })

  function onBack() {
    if (isCheckIn) goTo(total - 1)
    else if (index > 0) goTo(index - 1)
    else setStep('start')
  }

  function onNext() {
    if (!canContinue) return
    if (isCheckIn) finish()
    else if (index + 1 < total) goTo(index + 1)
    else goTo('checkin')
  }

  const headingId = 'quiz-question-heading'

  return (
    <div ref={topRef} className="flex scroll-mt-24 flex-col gap-6">
      <div>
        <div className="mb-2 flex items-center justify-between text-sm text-muted-foreground">
          <span aria-live="polite">{label}</span>
        </div>
        <div
          role="progressbar"
          aria-label={ui.progress}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={percent}
          className="h-2 w-full overflow-hidden rounded-full bg-muted"
        >
          <div className="h-full rounded-full bg-sage transition-all duration-700 ease-out" style={{ width: `${percent}%` }} />
        </div>
      </div>

      {/* key: each question eases in */}
      <div key={String(step)} className="fuad-rise rounded-3xl border border-border bg-card p-5 sm:p-9">
        <h2
          id={headingId}
          ref={headingRef}
          tabIndex={-1}
          className="mb-6 text-balance text-2xl leading-snug text-navy outline-none sm:text-3xl"
        >
          {questionText}
        </h2>

        <fieldset key={String(step)} aria-labelledby={headingId} className="flex flex-col gap-3">
          {options.map((o) => (
            <label key={o.key} className="block cursor-pointer">
              <input
                type="radio"
                name={`quiz-step-${String(step)}`}
                checked={o.selected}
                onChange={o.onSelect}
                className="peer sr-only"
              />
              <span
                className={cn(
                  'flex min-h-14 items-center rounded-2xl border bg-background px-5 py-4 text-base leading-snug text-navy transition-colors duration-500',
                  'hover:border-sage/60 peer-focus-visible:ring-2 peer-focus-visible:ring-ring/70 peer-focus-visible:ring-offset-2',
                  o.selected ? 'border-sage bg-sage/15 font-medium' : 'border-border',
                )}
              >
                {o.text}
              </span>
            </label>
          ))}
        </fieldset>
      </div>

      {/* On phones Back and Next stay within thumb reach, even below long answers. */}
      <div className="flex items-center justify-between gap-3 max-sm:sticky max-sm:bottom-0 max-sm:z-10 max-sm:-mx-4 max-sm:border-t max-sm:border-border max-sm:bg-background max-sm:px-4 max-sm:pb-[max(0.75rem,env(safe-area-inset-bottom))] max-sm:pt-3">
        <button
          type="button"
          onClick={onBack}
          className={cn(ctaVariants({ variant: 'outline', size: 'md' }), 'max-sm:flex-1')}
        >
          {ui.back}
        </button>
        <button
          type="button"
          onClick={onNext}
          disabled={!canContinue}
          className={cn(ctaVariants({ variant: 'primary', size: 'md' }), 'max-sm:flex-[2]')}
        >
          {isCheckIn ? ui.seeResult : ui.next}
        </button>
      </div>
    </div>
  )
}
