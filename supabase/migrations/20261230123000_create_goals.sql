create table public.goals (
  id uuid primary key default gen_random_uuid(),
  learner_id uuid not null references public.learners(id) on delete cascade,
  title text not null check (char_length(trim(title)) >= 2),
  description text not null default '',
  target_date date not null,
  status text not null default 'not_started'
    check (status in ('not_started', 'in_progress', 'completed')),
  progress integer not null default 0 check (progress between 0 and 100),
  created_by uuid not null references auth.users(id),
  created_at timestamptz not null default now()
);

create table public.milestones (
  id uuid primary key default gen_random_uuid(),
  goal_id uuid not null references public.goals(id) on delete cascade,
  title text not null check (char_length(trim(title)) >= 2),
  completed boolean not null default false,
  completed_at timestamptz
);

alter table public.goals enable row level security;
alter table public.milestones enable row level security;

create policy "Staff manage learner goals"
on public.goals
for all
using (public.current_user_role() in ('admin', 'trainer'))
with check (public.current_user_role() in ('admin', 'trainer'));

create policy "Learners read own goals"
on public.goals
for select
using (
  learner_id in (
    select id from public.learners
    where email = (select email from auth.users where id = auth.uid())
  )
);

create policy "Learners update own goal progress"
on public.goals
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
);

create policy "Staff manage milestones"
on public.milestones
for all
using (
  exists (
    select 1 from public.goals g
    where g.id = goal_id and public.current_user_role() in ('admin', 'trainer')
  )
)
with check (
  exists (
    select 1 from public.goals g
    where g.id = goal_id and public.current_user_role() in ('admin', 'trainer')
  )
);

create policy "Learners read milestones"
on public.milestones
for select
using (
  exists (
    select 1 from public.goals g
    join public.learners l on l.id = g.learner_id
    where g.id = goal_id
      and l.email = (select email from auth.users where id = auth.uid())
  )
);

create policy "Learners complete own milestones"
on public.milestones
for update
using (
  exists (
    select 1 from public.goals g
    join public.learners l on l.id = g.learner_id
    where g.id = goal_id
      and l.email = (select email from auth.users where id = auth.uid())
  )
)
with check (
  exists (
    select 1 from public.goals g
    join public.learners l on l.id = g.learner_id
    where g.id = goal_id
      and l.email = (select email from auth.users where id = auth.uid())
  )
);
