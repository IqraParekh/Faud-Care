'use client'

import { SubmitButton } from '@/components/admin/admin-fields'
import { deleteQuiz } from './actions'

/** Asks first: a deleted quiz can't be brought back, and its shared links stop working. */
export function DeleteQuizButton({ id, title }: { id: string; title: string }) {
  return (
    <form
      action={deleteQuiz}
      onSubmit={(e) => {
        const ok = window.confirm(
          `Delete "${title}"?\n\nThis can't be undone, and result links people have shared will stop working. To hide it for now, use Unpublish instead.`,
        )
        if (!ok) e.preventDefault()
      }}
    >
      <input type="hidden" name="id" value={id} />
      <SubmitButton variant="destructive" className="px-3 py-1.5">
        Delete
      </SubmitButton>
    </form>
  )
}
