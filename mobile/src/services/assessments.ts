import { supabase } from './supabase';
import type { Assessment } from '../types/assessment';

export type AssessmentInput = {
  learner_id: string;
  assessment_date: string;
  reading_score: number;
  writing_score: number;
  basic_skills_score: number;
  notes?: string;
};

export async function saveAssessment(input: AssessmentInput) {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error('Authentication required.');

  const { data, error } = await supabase
    .from('literacy_assessments')
    .insert({
      ...input,
      trainer_id: user.id,
      notes: input.notes?.trim() || null,
    })
    .select()
    .single();

  if (error) throw error;
  return data as Assessment;
}

export async function listLearnerAssessments(learnerId: string) {
  const { data, error } = await supabase
    .from('literacy_assessments')
    .select('*')
    .eq('learner_id', learnerId)
    .order('assessment_date', { ascending: false });

  if (error) throw error;
  return data as Assessment[];
}
