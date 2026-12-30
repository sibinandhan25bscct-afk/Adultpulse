create or replace view public.attendance_history
with (security_invoker = true)
as
select
  ar.id,
  ar.session_name,
  ar.session_date,
  ar.status,
  ar.learner_id,
  l.full_name as learner_name,
  ar.trainer_id,
  p.full_name as trainer_name,
  lc.id as centre_id,
  lc.name as centre_name
from public.attendance_records ar
join public.learners l on l.id = ar.learner_id
join public.profiles p on p.id = ar.trainer_id
left join public.learning_centres lc
  on ar.learner_id = any(lc.learner_ids);
