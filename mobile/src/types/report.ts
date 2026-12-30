export type ReportPeriod = 'all' | 'month' | 'quarter';

export type ReportRow = {
  learner_id: string;
  learner_name: string;
  centre_name: string | null;
  attendance_records: number;
  present_records: number;
  attendance_percentage: number;
  assessments: number;
  average_assessment_score: number;
  completed_activities: number;
  activity_completion_percentage: number;
};
