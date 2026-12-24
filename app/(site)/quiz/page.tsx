import type { Metadata } from 'next'
import Link from 'next/link'
import { getAllQuizzes, getQuizUi } from '@/lib/quiz/content'
import { EmptyState } from '@/components/empty-state'
import { PageHero } from '@/components/page-hero'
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

/** Lists every quiz. Quizzes are managed in Admin → Quizzes. */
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
        eyebrow="Quizzes"
        title={ui.quizzesTitle}
        description={ui.quizzesIntro}
        breadcrumbs={[{ name: 'Home', href: '/' }, { name: 'Quizzes' }]}
      />

      <section className="px-5 py-16 sm:px-8 md:py-24">
        <div className="mx-auto max-w-5xl">
          {quizzes.length === 0 && <EmptyState message="New quizzes are on their way. Please check back soon." />}
          <div className="grid gap-5 md:grid-cols-2">
            {quizzes.map((quiz, i) => (
              <Reveal key={quiz.slug} delay={i * 60} className="h-full">
                <article className="flex h-full flex-col items-start gap-4 rounded-3xl border border-border bg-card p-6 sm:p-8">
                  <h2 className="text-balance text-2xl leading-snug text-navy">{quiz.copy.title}</h2>
                  <p className="text-pretty leading-relaxed text-muted-foreground">{quiz.copy.description}</p>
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
    </>
  )
}
