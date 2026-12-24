import { notFound } from 'next/navigation'
import { getSupabaseServerClient } from '@/lib/supabase/server'
import { pickCopy } from '@/lib/quiz/content'
import { draftFromCopy, parseQuizContent } from '@/lib/quiz/draft'
import { QuizForm } from '../quiz-form'

export default async function EditQuizPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await getSupabaseServerClient()
  if (!supabase) notFound()

  const { data } = await supabase.from('quizzes').select('*').eq('id', id).maybeSingle()
  if (!data) notFound()
  const content = parseQuizContent(data.content)

  return (
    <div className="flex flex-col gap-6">
      <h1 className="font-heading text-2xl text-navy">Edit quiz</h1>
      {content ? (
        <QuizForm
          id={id}
          initial={draftFromCopy(String(data.slug), data.published === true, content, pickCopy(content).copy)}
        />
      ) : (
        <p className="rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
          This quiz’s saved content is damaged, so it can’t be edited here. Fix the “content” column in Supabase, or
          delete the quiz and add it again.
        </p>
      )}
    </div>
  )
}
