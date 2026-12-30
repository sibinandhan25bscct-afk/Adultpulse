import { supabase } from './supabase';
import type { LearnerActivity } from '../types/activity';

export type ActivityInput = {
  learner_id: string;
  activity_date: string;
  activity_name: string;
  activity_type: LearnerActivity['activity_type'];
  minutes: number;
};

export async function listLearners() {
  const { data, error } = await supabase
    .from('learners')
    .select('id, full_name')
    .eq('status', 'active')
    .order('full_name');
  if (error) throw error;
  return data as Array<{ id: string; full_name: string }>;
}

export async function assignActivity(input: ActivityInput) {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error('Authentication required.');

  const { data, error } = await supabase
    .from('learner_activities')
    .insert({ ...input, assigned_by: user.id })
    .select()
    .single();
  if (error) throw error;
  return data as LearnerActivity;
}

export async function listAssignedActivities() {
  const { data, error } = await supabase
    .from('learner_activities')
    .select('*')
    .order('activity_date', { ascending: false });
  if (error) throw error;
  return data as LearnerActivity[];
}

export async function completeActivity(id: string, score: number) {
  const { data, error } = await supabase
    .from('learner_activities')
    .update({
      completed: true,
      score,
      completed_at: new Date().toISOString(),
    })
    .eq('id', id)
    .select()
    .single();
  if (error) throw error;
  return data as LearnerActivity;
}
