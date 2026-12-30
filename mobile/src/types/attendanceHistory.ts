export type AttendanceHistoryRow = {
  id: string;
  session_name: string;
  session_date: string;
  status: 'present' | 'absent';
  learner_id: string;
  learner_name: string;
  trainer_id: string;
  trainer_name: string;
  centre_id: string | null;
  centre_name: string | null;
};
