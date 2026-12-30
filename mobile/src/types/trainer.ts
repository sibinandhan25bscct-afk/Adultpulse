export type TrainerStatus = 'active' | 'inactive';

export type TrainerAssignment = {
  id: string;
  full_name: string;
  email: string;
  centre: string;
  responsibility: string;
  status: TrainerStatus;
  learner_ids: string[];
  created_at: string;
};
