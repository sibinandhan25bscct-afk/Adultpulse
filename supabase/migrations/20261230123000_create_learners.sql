create type public.learner_status as enum ('active', 'inactive');

create table public.learners (
  id uuid primary key default gen_random_uuid(),
  full_name text not null check (char_length(trim(full_name)) >= 2),
  email text not null check (email ~* '^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$'),
  phone text,
  status public.learner_status not null default 'active',
  created_by uuid not null references auth.users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index learners_email_unique on public.learners (lower(email));

alter table public.learners enable row level security;

create policy "Admin and trainer staff can manage learners"
on public.learners
for all
using (public.current_user_role() in ('admin', 'trainer'))
with check (public.current_user_role() in ('admin', 'trainer'));

create policy "Learners can read their own learner profile"
on public.learners
for select
using (
  email = (select email from auth.users where id = auth.uid())
);

create policy "Learners update permitted profile details"
on public.learners
for update
using (
  email = (select email from auth.users where id = auth.uid())
)
with check (
  email = (select email from auth.users where id = auth.uid())
  and status = (select status from public.learners where id = public.learners.id)
);
