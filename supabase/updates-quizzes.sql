-- Quizzes managed from Admin -> Quizzes.
-- Run once in Supabase: SQL Editor -> New query -> paste -> Run.
-- Safe to run again: the two starting quizzes are only added while the table is empty.

create extension if not exists "pgcrypto";

create table if not exists public.quizzes (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  -- Results, questions, check-in and closing wording (see lib/quiz/types.ts, QuizContent).
  content jsonb not null,
  published boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

alter table public.quizzes enable row level security;
drop policy if exists "public can read published quizzes" on public.quizzes;
create policy "public can read published quizzes" on public.quizzes
  for select using (published = true or auth.uid() is not null);
drop policy if exists "authenticated can manage quizzes" on public.quizzes;
create policy "authenticated can manage quizzes" on public.quizzes
  for all using (auth.uid() is not null) with check (auth.uid() is not null);

-- ---------- starting data (only if the table is empty) ----------
insert into public.quizzes (slug, published, sort_order, content)
select * from (values
  ('coping', true, 10, $quiz${
 "types": [
  {
   "letter": "A",
   "slug": "fixer"
  },
  {
   "letter": "B",
   "slug": "processor"
  },
  {
   "letter": "C",
   "slug": "connector"
  },
  {
   "letter": "D",
   "slug": "pauser"
  }
 ],
 "checkInSupportOnAnswers": [
  2,
  3
 ],
 "translations": {
  "en": {
   "title": "What's your coping style under stress?",
   "shortTitle": "Coping style",
   "description": "Everyone has a go-to move when life gets heavy. Find out yours in about 2 minutes.",
   "intro": "Everyone has a go-to move when life gets heavy. Answer with your first instinct, not the answer you think is best. 10 questions, about 2 minutes.",
   "questions": [
    {
     "text": "It's 11pm and a stressful message lands on your phone. You...",
     "options": [
      {
       "letter": "A",
       "text": "Start drafting a reply or a plan right away"
      },
      {
       "letter": "B",
       "text": "Replay it in your head, trying to work out how you feel"
      },
      {
       "letter": "C",
       "text": "Screenshot it to a friend: \"Can you believe this?\""
      },
      {
       "letter": "D",
       "text": "Put the phone down and deal with it tomorrow"
      }
     ]
    },
    {
     "text": "A big deadline is three days away and you're behind.",
     "options": [
      {
       "letter": "A",
       "text": "Break it into tasks and make a timetable"
      },
      {
       "letter": "B",
       "text": "Feel the pressure heavily and need to settle yourself before starting"
      },
      {
       "letter": "C",
       "text": "Ask someone to check in on you or work alongside you"
      },
      {
       "letter": "D",
       "text": "Suddenly find yourself cleaning, scrolling, anything but the task"
      }
     ]
    },
    {
     "text": "Someone you love seems upset with you and you don't know why.",
     "options": [
      {
       "letter": "A",
       "text": "Ask them directly so you can sort it out"
      },
      {
       "letter": "B",
       "text": "Go quiet and reflect on what you might have done"
      },
      {
       "letter": "C",
       "text": "Ask someone close to you what they think is going on"
      },
      {
       "letter": "D",
       "text": "Give it space and hope it blows over"
      }
     ]
    },
    {
     "text": "Your plans fall through at the last minute.",
     "options": [
      {
       "letter": "A",
       "text": "Immediately start looking for plan B"
      },
      {
       "letter": "B",
       "text": "Feel the disappointment and let yourself sit with it"
      },
      {
       "letter": "C",
       "text": "Call someone to vent or make new plans together"
      },
      {
       "letter": "D",
       "text": "Shrug and switch to something comforting: a snack, a show, a nap"
      }
     ]
    },
    {
     "text": "After a really hard day, what helps most?",
     "options": [
      {
       "letter": "A",
       "text": "Writing tomorrow's to-do list so things feel under control"
      },
      {
       "letter": "B",
       "text": "Quiet time alone to make sense of it all"
      },
      {
       "letter": "C",
       "text": "Talking it through with someone who gets it"
      },
      {
       "letter": "D",
       "text": "Switching off completely"
      }
     ]
    },
    {
     "text": "You receive some critical feedback.",
     "options": [
      {
       "letter": "A",
       "text": "Make a list of what to change"
      },
      {
       "letter": "B",
       "text": "Feel it deeply; it stays with you for days"
      },
      {
       "letter": "C",
       "text": "Ask others whether they think it was fair"
      },
      {
       "letter": "D",
       "text": "Brush it off and try not to think about it"
      }
     ]
    },
    {
     "text": "A friend says, \"You seem stressed.\" Your first thought:",
     "options": [
      {
       "letter": "A",
       "text": "\"I am, but I've got it handled.\""
      },
      {
       "letter": "B",
       "text": "\"Do I? I need to figure out what's going on with me.\""
      },
      {
       "letter": "C",
       "text": "\"Thank you for noticing. Can we talk?\""
      },
      {
       "letter": "D",
       "text": "\"I'm fine.\" (and you change the subject)"
      }
     ]
    },
    {
     "text": "When a problem has no clear solution, you tend to...",
     "options": [
      {
       "letter": "A",
       "text": "Keep trying new angles until something works"
      },
      {
       "letter": "B",
       "text": "Feel stuck and keep turning it over in your mind"
      },
      {
       "letter": "C",
       "text": "Look for someone who has been through it"
      },
      {
       "letter": "D",
       "text": "Stop thinking about it until you have to"
      }
     ]
    },
    {
     "text": "After a stressful week, your phone shows...",
     "options": [
      {
       "letter": "A",
       "text": "A notes app full of lists and reminders"
      },
      {
       "letter": "B",
       "text": "Long journal entries or voice notes to yourself"
      },
      {
       "letter": "C",
       "text": "Long chats with your people"
      },
      {
       "letter": "D",
       "text": "Hours of screen time on reels"
      }
     ]
    },
    {
     "text": "The advice you'd most likely give a struggling friend:",
     "options": [
      {
       "letter": "A",
       "text": "\"Let's make a plan.\""
      },
      {
       "letter": "B",
       "text": "\"It's okay to feel this. Take your time.\""
      },
      {
       "letter": "C",
       "text": "\"You don't have to go through this alone.\""
      },
      {
       "letter": "D",
       "text": "\"Take a break. It'll look different tomorrow.\""
      }
     ]
    }
   ],
   "checkIn": {
    "question": "Over the past two weeks, how often have you felt overwhelmed or unable to cope?",
    "options": [
     "Rarely",
     "Sometimes",
     "Often",
     "Most days"
    ],
    "support": {
     "text": "You mentioned feeling overwhelmed often lately. That's worth paying attention to, and you don't have to carry it alone. Speaking with a counselor can help.",
     "helpline": "",
     "ctaLabel": "Book a session"
    }
   },
   "closing": {
    "text": "Most people use a mix of all four. Your result shows your go-to, not your limit. Want to build a fuller toolkit? Fuad's counselors and workshops can help.",
    "ctaLabel": "Explore Fuad",
    "ctaHref": "/"
   },
   "results": {
    "fixer": {
     "name": "The Fixer",
     "summary": "You meet stress with action. When something goes wrong, you're already making the plan.",
     "strength": "Practical and steady in a crisis. Problems don't linger long with you.",
     "blindSpot": "Some things can't be fixed, only felt. Feelings you park for later tend to pile up, and others may feel rushed when they just want to be heard.",
     "tryThis": "Before jumping in, ask yourself: \"Is this a problem to solve or a feeling to feel?\"",
     "reflection": "\"Tie your camel, then trust.\" Effort and reliance on Allah go together. (Tirmidhi 2517)"
    },
    "processor": {
     "name": "The Processor",
     "summary": "You feel things deeply and need to understand them before you can move on.",
     "strength": "Self-aware and empathic. Your decisions are thoughtful because you've sat with them.",
     "blindSpot": "Reflection can slide into rumination, replaying the same thoughts without reaching an answer.",
     "tryThis": "Give yourself 15 minutes of thinking time, then choose one small action, however small.",
     "reflection": "\"Verily, in the remembrance of Allah do hearts find rest.\" (Quran 13:28)"
    },
    "connector": {
     "name": "The Connector",
     "summary": "You turn to your people. Stress feels lighter when it's shared.",
     "strength": "Social support is one of the strongest protective factors in resilience research, and you use it naturally. People feel close to you.",
     "blindSpot": "Leaning on others' opinions before your own, or venting in loops that keep the stress alive.",
     "tryThis": "After talking it through, end with: \"So what's one thing I'll do?\"",
     "reflection": "\"Cooperate in righteousness and piety.\" (Quran 5:2)"
    },
    "pauser": {
     "name": "The Pauser",
     "summary": "You step back. When things get heavy, your instinct is to rest, distract or wait it out.",
     "strength": "You don't react in the heat of the moment, and you know rest matters.",
     "blindSpot": "Avoidance brings relief now but tends to add stress later, as things build up quietly.",
     "tryThis": "Pause with a return time: \"I'll come back to this at 4pm.\" The break is fine; the return is the key.",
     "reflection": "\"Your body has a right over you.\" Rest is valued; so is returning to what needs you. (Bukhari 1975)"
    }
   }
  }
 }
}$quiz$::jsonb),
  ('relationships', true, 20, $quiz${
 "types": [
  {
   "letter": "A",
   "slug": "steady-anchor"
  },
  {
   "letter": "B",
   "slug": "devoted-seeker"
  },
  {
   "letter": "C",
   "slug": "self-reliant"
  },
  {
   "letter": "D",
   "slug": "guarded-heart"
  }
 ],
 "checkInSupportOnAnswers": [
  2,
  3
 ],
 "translations": {
  "en": {
   "title": "How do you show up in close relationships?",
   "shortTitle": "Relationship style",
   "description": "Think about the people closest to you. Find out how you usually show up, in about 2 minutes.",
   "intro": "Think about the people closest to you: a spouse, family member or best friend. Answer with how you usually respond, not how you wish you did. 10 questions, about 2 minutes.",
   "questions": [
    {
     "text": "Someone close to you hasn't replied to your message in hours. You...",
     "options": [
      {
       "letter": "A",
       "text": "Assume they're busy and carry on with your day"
      },
      {
       "letter": "B",
       "text": "Keep checking whether they've seen it and wonder if something's wrong"
      },
      {
       "letter": "C",
       "text": "Barely notice; you'd rather not depend on replies anyway"
      },
      {
       "letter": "D",
       "text": "Feel uneasy, then tell yourself you don't care"
      }
     ]
    },
    {
     "text": "Someone close wants a deep conversation about your relationship.",
     "options": [
      {
       "letter": "A",
       "text": "Welcome it, even if it gets uncomfortable"
      },
      {
       "letter": "B",
       "text": "Feel relieved, and a bit anxious about what they'll say"
      },
      {
       "letter": "C",
       "text": "Feel a pull to change the subject or keep things light"
      },
      {
       "letter": "D",
       "text": "Want to open up, but brace yourself for it going wrong"
      }
     ]
    },
    {
     "text": "When you're going through something hard, you...",
     "options": [
      {
       "letter": "A",
       "text": "Reach out to one or two people you trust"
      },
      {
       "letter": "B",
       "text": "Reach out, but worry you're being too much"
      },
      {
       "letter": "C",
       "text": "Handle it alone and share once it's sorted"
      },
      {
       "letter": "D",
       "text": "Want support but find it very hard to ask"
      }
     ]
    },
    {
     "text": "Someone gets very close to you very quickly.",
     "options": [
      {
       "letter": "A",
       "text": "Enjoy it and let trust build at its own pace"
      },
      {
       "letter": "B",
       "text": "Feel thrilled and quickly invested"
      },
      {
       "letter": "C",
       "text": "Feel crowded and need some space"
      },
      {
       "letter": "D",
       "text": "Feel drawn in and suspicious at the same time"
      }
     ]
    },
    {
     "text": "After a disagreement with someone you love...",
     "options": [
      {
       "letter": "A",
       "text": "You talk it through once things have cooled down"
      },
      {
       "letter": "B",
       "text": "You want to fix it right away; the distance is hard to bear"
      },
      {
       "letter": "C",
       "text": "You need time alone, sometimes a lot of it"
      },
      {
       "letter": "D",
       "text": "You swing between wanting to repair and wanting to withdraw"
      }
     ]
    },
    {
     "text": "Someone you care about needs reassurance from you.",
     "options": [
      {
       "letter": "A",
       "text": "You give it easily"
      },
      {
       "letter": "B",
       "text": "You give it gladly; you know that feeling well"
      },
      {
       "letter": "C",
       "text": "You find it a bit draining or awkward"
      },
      {
       "letter": "D",
       "text": "You want to give it but feel unsure how"
      }
     ]
    },
    {
     "text": "Which thought sounds most like you?",
     "options": [
      {
       "letter": "A",
       "text": "\"People generally show up for me, and I show up for them.\""
      },
      {
       "letter": "B",
       "text": "\"I give a lot, and I worry it won't be returned.\""
      },
      {
       "letter": "C",
       "text": "\"I'm most comfortable when I don't need anyone.\""
      },
      {
       "letter": "D",
       "text": "\"I want closeness, but closeness is where I get hurt.\""
      }
     ]
    },
    {
     "text": "Someone close makes plans without you.",
     "options": [
      {
       "letter": "A",
       "text": "No problem; you both have your own lives"
      },
      {
       "letter": "B",
       "text": "You feel left out and wonder what it means"
      },
      {
       "letter": "C",
       "text": "Honestly, you're a little relieved"
      },
      {
       "letter": "D",
       "text": "You feel hurt, but you'd never say so"
      }
     ]
    },
    {
     "text": "Being vulnerable feels...",
     "options": [
      {
       "letter": "A",
       "text": "Uncomfortable sometimes, but worth it"
      },
      {
       "letter": "B",
       "text": "Natural; you'd rather overshare than hold back"
      },
      {
       "letter": "C",
       "text": "Unnecessary; you keep things private"
      },
      {
       "letter": "D",
       "text": "Risky; you share, then regret it"
      }
     ]
    },
    {
     "text": "Your closest friends would describe you as...",
     "options": [
      {
       "letter": "A",
       "text": "Dependable and easy to be around"
      },
      {
       "letter": "B",
       "text": "Caring and very attentive"
      },
      {
       "letter": "C",
       "text": "Independent and low-maintenance"
      },
      {
       "letter": "D",
       "text": "Loyal, but hard to fully read"
      }
     ]
    }
   ],
   "checkIn": {
    "question": "Do you generally feel safe, respected and free to be yourself in your closest relationships?",
    "options": [
     "Yes",
     "Mostly",
     "Not really",
     "No"
    ],
    "support": {
     "text": "Everyone deserves to feel safe with the people closest to them. If something doesn't feel right, talking to someone you trust or a counselor can help you make sense of it.",
     "helpline": "",
     "ctaLabel": "Speak with someone confidentially"
    }
   },
   "closing": {
    "text": "These patterns are learned, which means they can change. Many people grow more secure over time, especially with support. Want to understand your patterns better? Talk to a Fuad counselor or join a relationships workshop.",
    "ctaLabel": "Explore Fuad",
    "ctaHref": "/"
   },
   "results": {
    "steady-anchor": {
     "name": "The Steady Anchor",
     "summary": "You're comfortable with closeness and comfortable on your own. People feel safe around you.",
     "strength": "You trust easily without losing yourself, and you can repair after conflict.",
     "blindSpot": "You may not always notice when others need more reassurance than you do.",
     "tryThis": "Ask the people close to you, \"What helps you feel secure with me?\" Their answers may surprise you.",
     "reflection": "The believers are like one body; when one part aches, the whole body responds. (Bukhari 6011, Muslim 2586)"
    },
    "devoted-seeker": {
     "name": "The Devoted Seeker",
     "summary": "You love wholeheartedly and stay tuned in to every shift in your relationships.",
     "strength": "Warm, attentive and generous. People feel cared for by you.",
     "blindSpot": "Small signs of distance can feel like big threats, and the need for reassurance can drain you and others.",
     "tryThis": "When you feel the urge to seek reassurance, wait 10 minutes and ask yourself, \"What do I actually know right now?\"",
     "reflection": "\"Whoever relies upon Allah, He is sufficient for him.\" (Quran 65:3)"
    },
    "self-reliant": {
     "name": "The Self-Reliant",
     "summary": "You value independence and handle things on your own. Needing people doesn't come naturally.",
     "strength": "Capable, calm and steady under pressure. You respect others' space.",
     "blindSpot": "Others may feel shut out, and you may carry more alone than you need to.",
     "tryThis": "Share one small, real thing with someone close this week. Notice what happens.",
     "reflection": "The believer who mixes with people and bears patiently with them is better than one who doesn't. (Tirmidhi 2507)"
    },
    "guarded-heart": {
     "name": "The Guarded Heart",
     "summary": "You long for closeness and protect yourself from it at the same time. It can feel like a push and pull.",
     "strength": "Deeply loyal and perceptive. You notice what others miss.",
     "blindSpot": "The push and pull can confuse the people who love you, and it can leave you lonely even when you're surrounded.",
     "tryThis": "Next time you feel the urge to pull away, name it, even just to yourself: \"I'm protecting myself right now.\" This pattern often softens with support.",
     "reflection": "\"Allah does not burden a soul beyond what it can bear.\" (Quran 2:286)"
    }
   }
  }
 }
}$quiz$::jsonb)
) as v(slug, published, sort_order, content)
where not exists (select 1 from public.quizzes);

notify pgrst, 'reload schema';
