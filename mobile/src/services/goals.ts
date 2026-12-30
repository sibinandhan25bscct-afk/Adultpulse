import { supabase } from './supabase';
import type { Goal, GoalStatus, Milestone } from '../types/goal';

export type GoalInput = {
  learner_id: string;
  title: string;
  description: string;
  target_date: string;
  status: GoalStatus;
  progress: number;
};

export async function listLearnerGoals(learnerId: string) {
  const { data, error } = await supabase
    .from('goals')
    .select('*, milestones(*)')
    .eq('learner_id', learnerId)
    .order('target_date', { ascending: true });
  if (error) throw error;
  return data as Array<Goal & { milestones: Milestone[] }>;
}

export async function listLearners() {
  const { data, error } = await supabase
    .from('learners')
    .select('id, full_name')
    .eq('status', 'active')
    .order('full_name');
  if (error) throw error;
  return data as Array<{ id: string; full_name: string }>;
}

export async function getCurrentLearnerId() {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user?.email) return null;

  const { data, error } = await supabase
    .from('learners')
    .select('id')
    .ilike('email', user.email)
    .maybeSingle();
  if (error) throw error;
  return data?.id ?? null;
}

export async function createGoal(input: GoalInput) {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error('Authentication required.');

  const { data, error } = await supabase
    .from('goals')
    .insert({ ...input, created_by: user.id })
    .select()
    .single();
  if (error) throw error;
  return data as Goal;
}

export async function updateGoalProgress(id: string, progress: number, status: GoalStatus) {
  const { data, error } = await supabase
    .from('goals')
    .update({ progress, status })
    .eq('id', id)
    .select()
    .single();
  if (error) throw error;
  return data as Goal;
}

export async function addMilestone(goalId: string, title: string) {
  const { data, error } = await supabase
    .from('milestones')
    .insert({ goal_id: goalId, title })
    .select()
    .single();
  if (error) throw error;
  return data as Milestone;
}

export async function completeMilestone(id: string) {
  const { error } = await supabase
    .from('milestones')
    .update({ completed: true, completed_at: new Date().toISOString() })
    .eq('id', id);
  if (error) throw error;
}
