create table public.learning_centres (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(trim(name)) >= 2),
  address text not null check (char_length(trim(address)) >= 2),
  trainer_ids uuid[] not null default '{}',
  learner_ids uuid[] not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index learning_centres_name_unique
on public.learning_centres (lower(name));

alter table public.learning_centres enable row level security;

create policy "Admins manage learning centres"
on public.learning_centres
for all
using (public.current_user_role() = 'admin')
with check (public.current_user_role() = 'admin');
