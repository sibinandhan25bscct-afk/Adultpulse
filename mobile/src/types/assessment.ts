export type Assessment = {
  id: string;
  learner_id: string;
  trainer_id: string;
  assessment_date: string;
  reading_score: number;
  writing_score: number;
  basic_skills_score: number;
  notes: string | null;
  created_at: string;
};
