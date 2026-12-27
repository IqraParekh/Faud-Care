import type { Metadata } from 'next'
import Link from 'next/link'
import { getAllQuizzes, getQuizUi } from '@/lib/quiz/content'
import { EmptyState } from '@/components/empty-state'
import { PageHero } from '@/components/page-hero'
import { SectionHeading } from '@/components/section-heading'
import { LoosenTheKnot } from '@/components/wellbeing/loosen-the-knot'
import { OneMinutePause } from '@/components/wellbeing/one-minute-pause'
import { ReflectionCards } from '@/components/wellbeing/reflection-cards'
import { fillTemplate, quizMinutes } from '@/lib/quiz/scoring'
import { Reveal } from '@/components/reveal'
import { ctaVariants } from '@/components/ui/cta'
import { BreadcrumbSchema } from '@/components/seo-schema'
import { cn } from '@/lib/utils'

export function generateMetadata(): Metadata {
  const ui = getQuizUi()
  return {
    title: 'Quizzes',
    description: ui.quizzesIntro,
    alternates: { canonical: '/quiz' },
  }
}

/** "Know yourself, gently": the quizzes (managed in Admin → Quizzes) and the quiet interactions. */
export default async function QuizzesPage() {
  const quizzes = await getAllQuizzes()
  const ui = getQuizUi()

  return (
    <>
      <BreadcrumbSchema
        items={[
          { name: 'Home', url: '/' },
          { name: 'Quizzes', url: '/quiz' },
        ]}
      />
      <PageHero
        eyebrow="A space to pause"
        title={ui.quizzesTitle}
        description="A few small ways to pause, reflect and understand yourself a little better. No login, and nothing to get right."
        breadcrumbs={[{ name: 'Home', href: '/' }, { name: 'Quizzes' }]}
      />

      <section className="px-5 py-20 sm:px-8 md:py-28">
        <div className="mx-auto max-w-5xl">
          <Reveal>
            <SectionHeading title="Notice your patterns" description={ui.quizzesIntro} className="mb-12" />
          </Reveal>
          {quizzes.length === 0 && <EmptyState message="New quizzes are on their way. Please check back soon." />}
          <div className="grid gap-6 md:grid-cols-2">
            {quizzes.map((quiz, i) => (
              <Reveal key={quiz.slug} delay={i * 100} className="h-full">
                <article className="flex h-full flex-col items-start gap-4 rounded-3xl border border-border bg-card p-6 transition-all duration-700 ease-out hover:-translate-y-1 hover:border-sage/50 hover:shadow-[0_24px_50px_-36px_rgba(35,55,79,0.5)] sm:p-9">
                  <p className="text-sm text-muted-foreground">
                    {fillTemplate(quiz.ui.lengthNote, {
                      total: quiz.copy.questions.length,
                      minutes: quizMinutes(quiz.copy.questions.length),
                    })}
                  </p>
                  <h3 className="text-balance text-2xl leading-snug text-navy">{quiz.copy.title}</h3>
                  <p className="mb-3 text-pretty leading-relaxed text-muted-foreground">{quiz.copy.description}</p>
                  <Link
                    href={`/quiz/${quiz.slug}`}
                    aria-label={`${quiz.ui.takeThis}: ${quiz.copy.title}`}
                    className={cn(ctaVariants({ variant: 'primary', size: 'md' }), 'mt-auto')}
                  >
                    {quiz.ui.takeThis}
                  </Link>
                </article>
              </Reveal>
            ))}
          </div>
          {quizzes.length > 0 && (
            <p className="mt-10 text-pretty text-center text-sm leading-relaxed text-muted-foreground">
              {ui.disclaimer}
            </p>
          )}
        </div>
      </section>

      <section id="reflect" className="scroll-mt-18 bg-secondary/40 px-5 py-20 sm:px-8 md:py-28">
        <Reveal className="mx-auto max-w-3xl">
          <SectionHeading
            align="center"
            title="Take a moment to reflect"
            description="Draw a card and sit with the question for as long as you like."
            className="mb-10"
          />
          <ReflectionCards />
        </Reveal>
      </section>

      <section id="knot" className="scroll-mt-18 overflow-hidden px-5 py-20 sm:px-8 md:py-28">
        <Reveal className="mx-auto max-w-3xl">
          <SectionHeading
            align="center"
            eyebrow="Loosen the knot"
            title="What’s feeling tangled today?"
            description="Choose one, then press and hold to loosen it. You can also just tap."
            className="mb-10"
          />
          <LoosenTheKnot />
        </Reveal>
      </section>

      <section id="pause" className="scroll-mt-18 bg-mist/25 px-5 py-20 sm:px-8 md:py-28">
        <Reveal className="mx-auto flex max-w-3xl flex-col items-center">
          <SectionHeading
            align="center"
            title="A minute, just for you"
            description="Six slow breaths, with gentle words to follow. No sound."
            className="mb-8"
          />
          <OneMinutePause variant="primary" size="lg" />
          <p className="mt-14 max-w-md text-pretty text-center text-sm leading-relaxed text-muted-foreground">
            And if you’d ever like to talk something through with a person,{' '}
            <Link href="/support" className="text-navy underline underline-offset-4">
              FUAD’s support is here
            </Link>
            .
          </p>
        </Reveal>
      </section>
    </>
  )
}
