import { supabase } from './supabase';
import type { LearningCentre } from '../types/learningCentre';

export type LearningCentreInput = {
  name: string;
  address: string;
  trainer_ids: string[];
  learner_ids: string[];
};

export async function listLearningCentres() {
  const { data, error } = await supabase
    .from('learning_centres')
    .select('*')
    .order('name', { ascending: true });
  if (error) throw error;
  return data as LearningCentre[];
}

export async function createLearningCentre(input: LearningCentreInput) {
  const { data, error } = await supabase
    .from('learning_centres')
    .insert(input)
    .select()
    .single();
  if (error) throw error;
  return data as LearningCentre;
}

export async function updateLearningCentre(id: string, input: LearningCentreInput) {
  const { data, error } = await supabase
    .from('learning_centres')
    .update(input)
    .eq('id', id)
    .select()
    .single();
  if (error) throw error;
  return data as LearningCentre;
}
