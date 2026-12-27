import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { getAllQuizzes, getQuizUi } from '@/lib/quiz/content'
import { cn } from '@/lib/utils'
import { ctaVariants } from '@/components/ui/cta'
import { QuizCards } from '@/components/quiz/quiz-cards'
import { Reveal } from '@/components/reveal'
import { SectionHeading } from '@/components/section-heading'
import { OneMinutePause } from '@/components/wellbeing/one-minute-pause'

/** "Know yourself, gently": the quizzes, with quieter ways to pause beneath them. */
export async function KnowYourselfSection() {
  const quizzes = await getAllQuizzes()
  const ui = getQuizUi()
  if (quizzes.length === 0) return null

  return (
    <section className="bg-secondary/40 px-5 py-20 sm:px-8 md:py-28">
      <div className="mx-auto max-w-5xl">
        <SectionHeading title={ui.quizzesTitle} description={ui.quizzesIntro} className="mb-10" />
        <QuizCards quizzes={quizzes.slice(0, 2)} />
        <p className="mt-6 text-pretty text-sm leading-relaxed text-muted-foreground">{ui.disclaimer}</p>

        <Reveal className="mt-14 flex flex-col gap-5 border-t border-navy/10 pt-10 md:flex-row md:items-center md:justify-between">
          <p className="max-w-md text-balance font-heading text-xl leading-snug text-navy">
            Not in the mood for questions? Take a quieter moment instead.
          </p>
          <div className="flex flex-col gap-3 sm:flex-row">
            <OneMinutePause />
            <Link href="/quiz#reflect" className={cn(ctaVariants({ variant: 'outline', size: 'md' }))}>
              Draw a reflection card
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
