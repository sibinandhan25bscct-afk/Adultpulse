create type public.attendance_status as enum ('present', 'absent');

create table public.attendance_records (
  id uuid primary key default gen_random_uuid(),
  learner_id uuid not null references public.learners(id) on delete cascade,
  trainer_id uuid not null references auth.users(id),
  session_name text not null check (char_length(trim(session_name)) >= 2),
  session_date date not null,
  status public.attendance_status not null,
  notes text,
  created_at timestamptz not null default now()
);

create unique index attendance_unique_session
on public.attendance_records (learner_id, session_name, session_date);

alter publication supabase_realtime add table public.attendance_records;

alter table public.attendance_records enable row level security;

create policy "Admins and trainers manage attendance"
on public.attendance_records
for all
using (public.current_user_role() in ('admin', 'trainer'))
with check (public.current_user_role() in ('admin', 'trainer'));

create policy "Learners read own attendance"
on public.attendance_records
for select
using (
  learner_id in (
    select id from public.learners
    where email = (select email from auth.users where id = auth.uid())
  )
);
