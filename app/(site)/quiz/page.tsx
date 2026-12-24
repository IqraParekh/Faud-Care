import type { Metadata } from 'next'
import Link from 'next/link'
import { getAllQuizzes } from '@/lib/quiz/content'
import { PageHero } from '@/components/page-hero'
import { Reveal } from '@/components/reveal'
import { ctaVariants } from '@/components/ui/cta'
import { BreadcrumbSchema } from '@/components/seo-schema'
import { cn } from '@/lib/utils'

export function generateMetadata(): Metadata {
  const ui = getAllQuizzes()[0]?.ui
  return {
    title: 'Quizzes',
    description: ui?.quizzesIntro,
    alternates: { canonical: '/quiz' },
  }
}

/** Lists every quiz. Wording comes from /content/quizzes. */
export default function QuizzesPage() {
  const quizzes = getAllQuizzes()
  const ui = quizzes[0]?.ui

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
        title={ui?.quizzesTitle ?? 'Quizzes'}
        description={ui?.quizzesIntro}
        breadcrumbs={[{ name: 'Home', href: '/' }, { name: 'Quizzes' }]}
      />

      <section className="px-5 py-16 sm:px-8 md:py-24">
        <div className="mx-auto max-w-5xl">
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
          {ui && (
            <p className="mt-10 text-pretty text-center text-sm leading-relaxed text-muted-foreground">
              {ui.disclaimer}
            </p>
          )}
        </div>
      </section>
    </>
  )
}
