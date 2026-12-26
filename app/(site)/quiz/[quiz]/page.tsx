import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getQuiz, getQuizSlugs } from '@/lib/quiz/content'
import { QuizRunner } from '@/components/quiz/quiz-runner'
import { getRelatedReading } from '@/lib/wellbeing/related'
import { BreadcrumbSchema } from '@/components/seo-schema'

export async function generateStaticParams() {
  return (await getQuizSlugs()).map((quiz) => ({ quiz }))
}

type Params = { quiz: string }

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { quiz: slug } = await params
  const quiz = await getQuiz(slug)
  if (!quiz) return {}
  const path = `/quiz/${slug}`

  return {
    title: quiz.copy.title,
    description: quiz.copy.description,
    alternates: { canonical: path },
    openGraph: { title: quiz.copy.title, description: quiz.copy.description, url: path },
  }
}

/** The quiz itself. Answers stay in the browser (see QuizRunner). */
export default async function QuizPage({ params }: { params: Promise<Params> }) {
  const { quiz: slug } = await params
  const quiz = await getQuiz(slug)
  if (!quiz) notFound()
  const related = await getRelatedReading(slug)

  return (
    <>
      <BreadcrumbSchema
        items={[
          { name: 'Home', url: '/' },
          { name: 'Quizzes', url: '/quiz' },
          { name: quiz.copy.shortTitle, url: `/quiz/${slug}` },
        ]}
      />
      <section className="px-4 py-10 sm:px-8 md:py-16">
        <div className="mx-auto max-w-2xl">
          {/* key: start fresh when moving from one quiz to the other */}
          <QuizRunner key={quiz.slug} quiz={quiz} related={related} />
        </div>
      </section>
    </>
  )
}
