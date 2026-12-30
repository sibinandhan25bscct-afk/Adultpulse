import { supabase } from './supabase';
import type { Assessment } from '../types/assessment';
import type { LearnerActivity } from '../types/activity';

export type LearnerProgress = {
  learnerId: string;
  assessments: Assessment[];
  activities: LearnerActivity[];
};

export async function getLearnerProgress(): Promise<LearnerProgress | null> {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user?.email) return null;

  const { data: learner, error: learnerError } = await supabase
    .from('learners')
    .select('id')
    .ilike('email', user.email)
    .maybeSingle();
  if (learnerError) throw learnerError;
  if (!learner) return null;

  const [assessmentsResult, activitiesResult] = await Promise.all([
    supabase
      .from('literacy_assessments')
      .select('*')
      .eq('learner_id', learner.id)
      .order('assessment_date', { ascending: false }),
    supabase
      .from('learner_activities')
      .select('*')
      .eq('learner_id', learner.id)
      .order('activity_date', { ascending: false }),
  ]);

  if (assessmentsResult.error) throw assessmentsResult.error;
  if (activitiesResult.error) throw activitiesResult.error;

  return {
    learnerId: learner.id,
    assessments: assessmentsResult.data as Assessment[],
    activities: activitiesResult.data as LearnerActivity[],
  };
}
