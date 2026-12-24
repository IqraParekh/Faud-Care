'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { adminContext } from '@/lib/admin/auth'
import { moveRow } from '@/lib/admin/reorder'
import { defaultLocale } from '@/lib/quiz/content'
import { contentFromDraft, parseQuizContent, slugify, type QuizDraft } from '@/lib/quiz/draft'

const LIST_PATH = '/admin/quizzes'
const { fail, requireClient } = adminContext(LIST_PATH)

function refresh() {
  revalidatePath('/', 'layout')
}

/**
 * Creates a quiz (id = null) or updates one. Problems are returned rather than
 * redirected, so a long, half-written quiz is never lost.
 */
export async function saveQuiz(id: string | null, draft: QuizDraft): Promise<{ error: string }> {
  const supabase = await requireClient()

  let existing
  if (id) {
    const { data, error } = await supabase.from('quizzes').select('content').eq('id', id).maybeSingle()
    if (error) return { error: error.message }
    if (!data) return { error: 'This quiz no longer exists. It may have been deleted.' }
    existing = parseQuizContent(data.content) ?? undefined
  }

  const result = contentFromDraft(draft, defaultLocale, existing)
  if ('error' in result) return result

  const slug = slugify(draft.slug || draft.title)
  if (!slug) return { error: 'Please enter a link name using English letters or numbers.' }
  const row = { slug, content: result.content, published: draft.published === true }

  let error
  if (id) {
    ;({ error } = await supabase.from('quizzes').update(row).eq('id', id))
  } else {
    // New quizzes go to the end of the list.
    const { data: last } = await supabase
      .from('quizzes')
      .select('sort_order')
      .order('sort_order', { ascending: false })
      .limit(1)
      .maybeSingle()
    ;({ error } = await supabase
      .from('quizzes')
      .insert({ ...row, sort_order: Number(last?.sort_order ?? 0) + 10 }))
  }
  if (error) {
    return {
      error:
        error.code === '23505'
          ? `Another quiz already uses the link "${slug}". Please choose a different link name.`
          : error.message,
    }
  }

  refresh()
  redirect(`${LIST_PATH}?saved=1`)
}

export async function deleteQuiz(formData: FormData) {
  const supabase = await requireClient()
  const { error } = await supabase.from('quizzes').delete().eq('id', String(formData.get('id')))
  if (error) fail(error.message)

  refresh()
  redirect(`${LIST_PATH}?saved=1`)
}

export async function moveQuiz(formData: FormData) {
  const supabase = await requireClient()
  const direction = formData.get('direction') === 'up' ? 'up' : 'down'
  const message = await moveRow(supabase, 'quizzes', String(formData.get('id')), direction)
  if (message) fail(message)

  refresh()
  redirect(LIST_PATH)
}

export async function toggleQuiz(formData: FormData) {
  const supabase = await requireClient()
  const { error } = await supabase
    .from('quizzes')
    .update({ published: formData.get('published') === 'true' })
    .eq('id', String(formData.get('id')))
  if (error) fail(error.message)

  refresh()
  redirect(LIST_PATH)
}
