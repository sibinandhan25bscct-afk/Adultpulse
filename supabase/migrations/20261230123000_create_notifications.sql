create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  recipient_id uuid not null references auth.users(id) on delete cascade,
  title text not null check (char_length(trim(title)) >= 2),
  message text not null check (char_length(trim(message)) >= 2),
  type text not null check (type in ('attendance', 'activity', 'learning_update')),
  read_at timestamptz,
  created_at timestamptz not null default now()
);

alter table public.notifications enable row level security;

create policy "Users read own notifications"
on public.notifications
for select
using (recipient_id = auth.uid());

create policy "Users mark own notifications read"
on public.notifications
for update
using (recipient_id = auth.uid())
with check (
  recipient_id = auth.uid()
  and read_at is not null
);

create policy "Staff create notifications"
on public.notifications
for insert
with check (public.current_user_role() in ('admin', 'trainer'));
