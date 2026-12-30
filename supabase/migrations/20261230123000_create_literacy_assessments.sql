create table public.literacy_assessments (
  id uuid primary key default gen_random_uuid(),
  learner_id uuid not null references public.learners(id) on delete cascade,
  trainer_id uuid not null references auth.users(id),
  assessment_date date not null,
  reading_score numeric(5,2) not null check (reading_score between 0 and 100),
  writing_score numeric(5,2) not null check (writing_score between 0 and 100),
  basic_skills_score numeric(5,2) not null check (basic_skills_score between 0 and 100),
  notes text,
  created_at timestamptz not null default now()
);

alter table public.literacy_assessments enable row level security;

create policy "Admins and trainers manage literacy assessments"
on public.literacy_assessments
for all
using (public.current_user_role() in ('admin', 'trainer'))
with check (public.current_user_role() in ('admin', 'trainer'));

create policy "Learners read own literacy assessments"
on public.literacy_assessments
for select
using (
  learner_id in (
    select id from public.learners
    where email = (select email from auth.users where id = auth.uid())
  )
);
