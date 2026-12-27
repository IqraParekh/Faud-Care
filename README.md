# fuad-care

This is a [Next.js](https://nextjs.org) project bootstrapped with [v0](https://v0.app).

## Built with v0

This repository is linked to a [v0](https://v0.app) project. You can continue developing by visiting the link below -- start new chats to make changes, and v0 will push commits directly to this repo. Every merge to `main` will automatically deploy.

[Continue working on v0 →](https://v0.app/chat/projects/prj_KkzCmJ5nZcmpxLMGErnAxGF1HAKo)

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

## Learn More

To learn more, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.
- [v0 Documentation](https://v0.app/docs) - learn about v0 and how to use it.

## Event registration (embedded Google Form)

The "Register" button on an event opens `/events/<id>/register`, which embeds the
event's Google Form (the *Registration link* set in Admin → Events) inside the site.
Submissions still go to Google, so the linked Google Sheet keeps filling as before.

Google Form setup checklist:
- Responses → *Link to Sheets* stays on (nothing changes there).
- Settings → turn **off** "Restrict to users in your organisation" and "Limit to 1 response"
  (both force a Google sign-in, which will not work inside an embed).
- Avoid file-upload questions (they also require sign-in).
- Customise → set the theme colour/background/font to match the site (sage / ivory).
- Settings → Presentation → write a friendly confirmation message.
- Single-page forms get the FUAD.Care "You're registered" screen automatically.
  For multi-page forms, rely on the Google confirmation message instead.
- Non-Google links (Zoom, YouTube…) keep opening in a new tab.

## Know yourself, gently (/quiz and the homepage check-in)

Small interactions in `components/wellbeing/`: "What's sitting with you today?" with its knot to loosen (homepage and `/quiz`), content discovery (homepage), and
the 60-second pause and reflection cards (`/quiz`, below the quizzes). All wording is in
`lib/wellbeing/content.ts`. What a visitor chooses stays in the browser tab's memory: it is not stored,
sent, put in the URL or passed to analytics or Meta. Please keep it that way for anything added here.

## Quizzes (/quiz)

No-login quizzes, starting with `/quiz/coping` and `/quiz/relationships`. Every result has its own
shareable URL (for example `/quiz/coping/fixer`, or a tie such as `/quiz/coping/fixer-and-connector`)
plus auto-generated share images at `/quiz/<quiz>/<result>/image?format=post|story|og`.

**Setup:** run `supabase/updates-quizzes.sql` once in the Supabase SQL Editor. It creates the `quizzes`
table and copies in the two starting quizzes. Until then the site shows the copies in `content/quizzes/`.

**Editing quizzes:** Admin → Quizzes. Add, edit, reorder, publish/unpublish and delete quizzes there.
Each quiz has four results, and each question has four answers, one counting towards each result.
Renaming a result keeps its link, so results people already shared keep working.

**Still edited in code**, in `content/quizzes/`:
- `ui.json`: button labels, the disclaimer, tie headings, email-signup text (shared by all quizzes).
- `settings.json`: `showReflections` (true/false) switches the faith reflection line on every
  result; `emailSignup` (true/false) shows or hides the optional email box.
- `coping.json`, `relationships.json`: only the fallback copies, used when the database can't be read.

**Privacy:** answers and the check-in answer exist only in the browser tab's memory. They are not
stored, sent, put in the URL or passed to analytics. The only thing saved is an optional email
(table `quiz_signups`, created by `supabase/updates-quiz-signups.sql`; run it once in Supabase).

**Analytics:** `lib/quiz/analytics.ts` sends anonymous events (`quiz_start`, `quiz_question`,
`quiz_complete` with the result, `quiz_click`, `quiz_share`) to Plausible, GA4 or a dataLayer if one is
installed on the site. None is installed today, so nothing is recorded until you add one (after cookie
consent, if the tool needs it). UTM tags on links to the quiz are picked up by that tool.
