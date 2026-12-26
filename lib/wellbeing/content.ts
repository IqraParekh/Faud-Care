/**
 * Wording for the "Know yourself, gently" interactions (components/wellbeing).
 * Client-safe: plain text and types only. Add, edit or remove items here.
 *
 * Tone: warm, plain and unhurried. Never diagnose, score or promise an outcome.
 */

// ---------- "How are you arriving today?" ----------

export type Arrival = {
  id: string
  label: string
  reflection: string
  /** Somewhere on this site that may suit this moment. */
  explore: { label: string; href: string }
  /** Quietly mention that people are available to talk to. */
  offerSupport?: boolean
}

export const arrivals: Arrival[] = [
  {
    id: 'calm',
    label: 'Calm',
    reflection: 'It’s good to notice calm when it’s here. There’s nothing you need to do with it.',
    explore: { label: 'Draw a reflection card', href: '/quiz#reflect' },
  },
  {
    id: 'okay',
    label: 'Okay',
    reflection: 'Okay is a perfectly good place to be. You don’t have to make it into anything more.',
    explore: { label: 'Get to know yourself a little', href: '/quiz' },
  },
  {
    id: 'heavy',
    label: 'Heavy',
    reflection: 'Thank you for being honest about that. You don’t have to explain it or fix it right now.',
    explore: { label: 'Put something down for a moment', href: '/quiz#pebble' },
    offerSupport: true,
  },
  {
    id: 'overwhelmed',
    label: 'Overwhelmed',
    reflection: 'Before you continue, take one slow breath. One thing at a time is enough.',
    explore: { label: 'Explore something that may help', href: '/quiz#pebble' },
    offerSupport: true,
  },
  {
    id: 'hopeful',
    label: 'Hopeful',
    reflection: 'Hope can be quiet and still be real. Let it keep you company today.',
    explore: { label: 'Draw a reflection card', href: '/quiz#reflect' },
  },
]

// ---------- "Leave a pebble" ----------

export type PebbleKind = {
  id: string
  label: string
  /** Tailwind background class, from the FUAD palette. */
  tone: string
  /** Shown one after another as more pebbles are left. */
  reflections: string[]
}

export const pebbleKinds: PebbleKind[] = [
  {
    id: 'carrying',
    label: 'Something I’m carrying',
    tone: 'bg-navy',
    reflections: [
      'Not everything you carry needs to be carried alone.',
      'You can set it down for a moment. It’s all right to rest your hands.',
    ],
  },
  {
    id: 'grateful',
    label: 'Something I’m grateful for',
    tone: 'bg-beige',
    reflections: [
      'Small good things count too. Let this one stay with you a little longer.',
      'Noticing it is its own kind of thank you.',
    ],
  },
  {
    id: 'thinking',
    label: 'Something I’m thinking about',
    tone: 'bg-teal',
    reflections: [
      'Some thoughts need time more than they need answers.',
      'You can come back to this one. It doesn’t have to be settled today.',
    ],
  },
  {
    id: 'letting-go',
    label: 'Something I need to let go of',
    tone: 'bg-sage',
    reflections: [
      'Letting go rarely happens all at once. This can be one small part of it.',
      'You’re allowed to loosen your grip before you feel ready to open your hand.',
    ],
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
