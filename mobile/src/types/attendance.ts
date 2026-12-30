export type AttendanceStatus = 'present' | 'absent';

export type AttendanceRecord = {
  id: string;
  learner_id: string;
  trainer_id: string;
  session_name: string;
  session_date: string;
  status: AttendanceStatus;
  notes: string | null;
  created_at: string;
};
