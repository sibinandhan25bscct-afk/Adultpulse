import { supabase } from './supabase';
import type { TrainerAssignment, TrainerStatus } from '../types/trainer';

export type TrainerInput = {
  full_name: string;
  email: string;
  centre: string;
  responsibility: string;
  status: TrainerStatus;
  learner_ids: string[];
};

export async function listTrainers() {
  const { data, error } = await supabase
    .from('trainer_assignments')
    .select('*')
    .order('full_name', { ascending: true });
  if (error) throw error;
  return data as TrainerAssignment[];
}

export async function createTrainer(input: TrainerInput) {
  const { data, error } = await supabase
    .from('trainer_assignments')
    .insert(input)
    .select()
    .single();
  if (error) throw error;
  return data as TrainerAssignment;
}

export async function updateTrainer(id: string, input: TrainerInput) {
  const { data, error } = await supabase
    .from('trainer_assignments')
    .update(input)
    .eq('id', id)
    .select()
    .single();
  if (error) throw error;
  return data as TrainerAssignment;
}

export async function deactivateTrainer(id: string) {
  const { error } = await supabase
    .from('trainer_assignments')
    .update({ status: 'inactive' })
    .eq('id', id);
  if (error) throw error;
}
