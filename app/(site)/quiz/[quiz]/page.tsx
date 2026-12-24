import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getQuiz, getQuizSlugs } from '@/lib/quiz/content'
import { QuizRunner } from '@/components/quiz/quiz-runner'
import { BreadcrumbSchema } from '@/components/seo-schema'

export const dynamicParams = false

export function generateStaticParams() {
  return getQuizSlugs().map((quiz) => ({ quiz }))
}

type Params = { quiz: string }

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { quiz: slug } = await params
  const quiz = getQuiz(slug)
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
  const quiz = getQuiz(slug)
  if (!quiz) notFound()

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
          <QuizRunner key={quiz.slug} quiz={quiz} />
        </div>
      </section>
    </>
  )
}
