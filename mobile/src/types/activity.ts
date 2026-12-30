export type LearnerActivity = {
  id: string;
  learner_id: string;
  activity_date: string;
  activity_name: string;
  completed: boolean;
  minutes: number;
  activity_type: 'reading' | 'writing' | 'vocabulary' | 'numeracy';
  score: number | null;
  assigned_by: string | null;
  completed_at: string | null;
  created_at: string;
};
