import { supabase } from './supabase';
import type { Learner, LearnerStatus } from '../types/learner';

export type LearnerInput = {
  full_name: string;
  email: string;
  phone?: string;
  status: LearnerStatus;
};

export async function listLearners() {
  const { data, error } = await supabase
    .from('learners')
    .select('*')
    .order('full_name', { ascending: true });

  if (error) throw error;
  return data as Learner[];
}

export async function createLearner(input: LearnerInput) {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error('Authentication required.');

  const { data, error } = await supabase
    .from('learners')
    .insert({ ...input, created_by: user.id })
    .select()
    .single();

  if (error) throw error;
  return data as Learner;
}

export async function updateLearner(id: string, input: LearnerInput) {
  const { data, error } = await supabase
    .from('learners')
    .update(input)
    .eq('id', id)
    .select()
    .single();

  if (error) throw error;
  return data as Learner;
}
