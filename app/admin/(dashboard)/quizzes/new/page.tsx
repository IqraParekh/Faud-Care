import { pickCopy, starterQuiz } from '@/lib/quiz/content'
import { LETTERS, draftFromCopy, emptyQuestion, emptyResult } from '@/lib/quiz/draft'
import { QuizForm } from '../quiz-form'

export default function NewQuizPage() {
  // The check-in and closing start with the wording the original quizzes use.
  const { checkIn, closing } = draftFromCopy('', false, starterQuiz, pickCopy(starterQuiz).copy)

  return (
    <div className="flex flex-col gap-6">
      <h1 className="font-heading text-2xl text-navy">Add quiz</h1>
      <QuizForm
        id={null}
        initial={{
          slug: '',
          published: false,
          title: '',
          shortTitle: '',
          description: '',
          intro: '',
          results: LETTERS.map(emptyResult),
          questions: [emptyQuestion()],
          checkIn,
          closing,
        }}
      />
    </div>
  )
}
