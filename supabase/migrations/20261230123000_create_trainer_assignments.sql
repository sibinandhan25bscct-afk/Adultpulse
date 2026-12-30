create table public.trainer_assignments (
  id uuid primary key default gen_random_uuid(),
  full_name text not null check (char_length(trim(full_name)) >= 2),
  email text not null check (email ~* '^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$'),
  centre text not null check (char_length(trim(centre)) >= 2),
  responsibility text not null default '',
  status public.learner_status not null default 'active',
  learner_ids uuid[] not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index trainer_assignments_email_unique
on public.trainer_assignments (lower(email));

alter table public.trainer_assignments enable row level security;

create policy "Admins manage trainer assignments"
on public.trainer_assignments
for all
using (public.current_user_role() = 'admin')
with check (public.current_user_role() = 'admin');
