import { supabase } from './supabase';
import type { ReportPeriod, ReportRow } from '../types/report';

export type ReportFilters = {
  period: ReportPeriod;
  centre?: string;
  learner?: string;
};

function periodStart(period: ReportPeriod) {
  if (period === 'all') return null;
  const date = new Date();
  if (period === 'month') date.setMonth(date.getMonth() - 1);
  if (period === 'quarter') date.setMonth(date.getMonth() - 3);
  return date.toISOString().slice(0, 10);
}

export async function getReportRows(filters: ReportFilters) {
  const start = periodStart(filters.period);
  const [attendanceResult, assessmentResult, activityResult, centresResult] = await Promise.all([
    supabase.from('attendance_records').select('learner_id,status,session_date'),
    supabase.from('literacy_assessments').select('learner_id,assessment_date,reading_score,writing_score,basic_skills_score'),
    supabase.from('learner_activities').select('learner_id,activity_date,completed'),
    supabase.from('learning_centres').select('name,learner_ids'),
  ]);

  if (attendanceResult.error) throw attendanceResult.error;
  if (assessmentResult.error) throw assessmentResult.error;
  if (activityResult.error) throw activityResult.error;
  if (centresResult.error) throw centresResult.error;

  const learnerIds = new Set<string>();
  attendanceResult.data.forEach((row) => learnerIds.add(row.learner_id));
  assessmentResult.data.forEach((row) => learnerIds.add(row.learner_id));
  activityResult.data.forEach((row) => learnerIds.add(row.learner_id));

  const { data: learners, error: learnerError } = await supabase
    .from('learners')
    .select('id,full_name')
    .in('id', Array.from(learnerIds));
  if (learnerError) throw learnerError;

  const centreByLearner = new Map<string, string>();
  centresResult.data.forEach((centre) => {
    centre.learner_ids.forEach((id: string) => centreByLearner.set(id, centre.name));
  });

  const rows: ReportRow[] = (learners ?? []).map((learner) => {
    const attendance = attendanceResult.data.filter(
      (row) => row.learner_id === learner.id && (!start || row.session_date >= start),
    );
    const assessments = assessmentResult.data.filter(
      (row) => row.learner_id === learner.id && (!start || row.assessment_date >= start),
    );
    const activities = activityResult.data.filter(
      (row) => row.learner_id === learner.id && (!start || row.activity_date >= start),
    );
    const present = attendance.filter((row) => row.status === 'present').length;
    const completed = activities.filter((row) => row.completed).length;
    const assessmentAverage = assessments.length
      ? Math.round(
          assessments.reduce(
            (sum, row) =>
              sum +
              (Number(row.reading_score) +
                Number(row.writing_score) +
                Number(row.basic_skills_score)) /
                3,
            0,
          ) / assessments.length,
        )
      : 0;

    return {
      learner_id: learner.id,
      learner_name: learner.full_name,
      centre_name: centreByLearner.get(learner.id) ?? null,
      attendance_records: attendance.length,
      present_records: present,
      attendance_percentage: attendance.length
        ? Math.round((present / attendance.length) * 100)
        : 0,
      assessments: assessments.length,
      average_assessment_score: assessmentAverage,
      completed_activities: completed,
      activity_completion_percentage: activities.length
        ? Math.round((completed / activities.length) * 100)
        : 0,
    };
  });

  return rows.filter(
    (row) =>
      (!filters.centre ||
        row.centre_name?.toLowerCase().includes(filters.centre.toLowerCase())) &&
      (!filters.learner ||
        row.learner_name.toLowerCase().includes(filters.learner.toLowerCase())),
  );
}
