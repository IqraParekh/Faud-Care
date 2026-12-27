/**
 * Wording for the "Know yourself, gently" interactions (components/wellbeing).
 * Client-safe: plain text and types only. Add, edit or remove items here.
 *
 * Tone: warm, plain and unhurried. Never diagnose, score or promise an outcome.
 */

// ---------- "What's sitting with you today?" ----------

export type TangleId = 'worry' | 'hurt' | 'decision' | 'unsaid'

export type Tangle = {
  id: TangleId
  label: string
  /** Thread colour. The room's tint for each id is in globals.css (.fuad-room). */
  color: string
  /** Said as soon as it is chosen. */
  response: string
  /** Said once the knot has opened. */
  reflection: string
}

export const tangles: Tangle[] = [
  {
    id: 'worry',
    label: 'A worry',
    color: '#6c8b8e',
    response: 'You don’t have to solve everything right now.',
    reflection: 'It didn’t have to come undone all at once.',
  },
  {
    id: 'hurt',
    label: 'A hurt',
    color: '#a98467',
    response: 'It’s allowed to matter, even if nobody else saw it.',
    reflection: 'Gently is still a way forward.',
  },
  {
    id: 'decision',
    label: 'A decision',
    color: '#23374f',
    response: 'It’s all right not to know yet.',
    reflection: 'You don’t need the whole answer to find one loose end.',
  },
  {
    id: 'unsaid',
    label: 'Something unsaid',
    color: '#82957f',
    response: 'You don’t have to say it here. Noticing it is enough for now.',
    reflection: 'Some words need a little room before they’re ready.',
  },
]

// ---------- "Take a 60-second pause" ----------

/** One breath: in for 4 seconds, out for 6. Six breaths make a minute. */
export const breath = { inSeconds: 4, outSeconds: 6 }

/** One line per breath. */
export const pauseLines = [
  'Arrive just as you are.',
  'Let your shoulders soften.',
  'Loosen your jaw and your hands.',
  'Feel the ground holding you up.',
  'There’s nothing to fix right now.',
  'One more, in your own time.',
]

// ---------- Reflection cards ----------

export type CardCategory = 'Self' | 'Emotions' | 'Relationships' | 'Communication' | 'Growth' | 'Letting go'

export type ReflectionCard = { id: string; category: CardCategory; question: string }

const questions: Record<CardCategory, string[]> = {
  Self: [
    'When was the last time you felt genuinely at ease?',
    'What do you wish people understood about you?',
    'What part of your day feels most like your own?',
    'What helps you feel like yourself again?',
  ],
  Emotions: [
    'Which feeling has been visiting you most often lately?',
    'What feeling do you find hardest to let others see?',
    'What does your body do when something matters to you?',
    'If today had a weather, what would it be?',
  ],
  Relationships: [
    'Who can you be quiet with?',
    'Who would you like to feel a little closer to?',
    'When do you feel most cared for by someone?',
    'What do you give easily to others, but find hard to receive?',
  ],
  Communication: [
    'What have you been meaning to say, and to whom?',
    'When did you last feel truly listened to?',
    'What do you need before a difficult conversation can feel safe?',
    'What do you tend to say when you mean “I’m hurt”?',
  ],
  Growth: [
    'What have you been avoiding because you don’t yet know how to handle it?',
    'What can you do now that once felt difficult?',
    'What small step would feel kind rather than impressive?',
    'What is something you are still learning, and allowed to be slow at?',
  ],
  'Letting go': [
    'What are you carrying that you don’t need to carry alone?',
    'Which expectation could you hold a little more lightly?',
    'What would you put down if nobody was watching?',
    'What has already passed, but still takes up room?',
  ],
}

export const cardCategories = Object.keys(questions) as CardCategory[]

export const reflectionCards: ReflectionCard[] = cardCategories.flatMap((category) =>
  questions[category].map((question, i) => ({ id: `${category}-${i}`, category, question })),
)
