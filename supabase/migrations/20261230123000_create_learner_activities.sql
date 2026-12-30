create table public.learner_activities (
  id uuid primary key default gen_random_uuid(),
  learner_id uuid not null references public.learners(id) on delete cascade,
  activity_date date not null,
  activity_name text not null check (char_length(trim(activity_name)) >= 2),
  completed boolean not null default false,
  minutes integer not null default 0 check (minutes >= 0),
  activity_type text not null check (activity_type in ('reading', 'writing', 'vocabulary', 'numeracy')),
  score numeric(5,2) check (score between 0 and 100),
  assigned_by uuid references auth.users(id),
  completed_at timestamptz,
  created_at timestamptz not null default now()
);

alter table public.learner_activities enable row level security;

create policy "Staff manage learner activities"
on public.learner_activities
for all
using (public.current_user_role() in ('admin', 'trainer'))
with check (public.current_user_role() in ('admin', 'trainer'));

create policy "Learners read own activities"
on public.learner_activities
for select
using (
  learner_id in (
    select id from public.learners
    where email = (select email from auth.users where id = auth.uid())
  )
);

create policy "Learners complete own activities"
on public.learner_activities
for update
using (
  learner_id in (
    select id from public.learners
    where email = (select email from auth.users where id = auth.uid())
  )
)
with check (
  learner_id in (
    select id from public.learners
    where email = (select email from auth.users where id = auth.uid())
  )
  and completed = true
  and score between 0 and 100
);
