export type LearnerStatus = 'active' | 'inactive';

export type Learner = {
  id: string;
  full_name: string;
  email: string;
  phone: string | null;
  status: LearnerStatus;
  created_by: string;
  created_at: string;
};
