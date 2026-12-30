export type AdultPulseRole = 'admin' | 'trainer' | 'learner';

export type UserProfile = {
  id: string;
  full_name: string;
  role: AdultPulseRole;
};
