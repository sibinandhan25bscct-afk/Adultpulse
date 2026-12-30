export type GoalStatus = 'not_started' | 'in_progress' | 'completed';

export type Goal = {
  id: string;
  learner_id: string;
  title: string;
  description: string;
  target_date: string;
  status: GoalStatus;
  progress: number;
  created_by: string;
  created_at: string;
};

export type Milestone = {
  id: string;
  goal_id: string;
  title: string;
  completed: boolean;
  completed_at: string | null;
};
