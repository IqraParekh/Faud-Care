-- Optional email signup shown after a quiz result.
-- Run once in the Supabase SQL editor. Stores only the email and which quiz
-- the form was on; never quiz answers, results or check-in responses.

create table if not exists public.quiz_signups (
  id uuid primary key default gen_random_uuid(),
  email text not null check (char_length(email) <= 254),
  source text not null default '',
  created_at timestamptz not null default now()
);

create unique index if not exists quiz_signups_email_key
  on public.quiz_signups (lower(email));

alter table public.quiz_signups enable row level security;

-- Visitors can add themselves but can never read the list.
create policy "anyone can sign up from a quiz"
  on public.quiz_signups for insert
  to anon, authenticated
  with check (true);

-- Signed-in admins can read and manage the list (Table editor / export).
create policy "authenticated can manage quiz signups"
  on public.quiz_signups for all
  to authenticated
  using (true) with check (true);
