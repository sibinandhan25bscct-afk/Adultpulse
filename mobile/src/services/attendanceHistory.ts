import { supabase } from './supabase';
import type { AttendanceHistoryRow } from '../types/attendanceHistory';

export type AttendanceFilters = {
  date?: string;
  learner?: string;
  centre?: string;
  trainer?: string;
  status?: 'present' | 'absent';
};

export async function listAttendanceHistory(filters: AttendanceFilters) {
  let query = supabase
    .from('attendance_history')
    .select('*')
    .order('session_date', { ascending: false });

  if (filters.date) query = query.eq('session_date', filters.date);
  if (filters.learner) query = query.ilike('learner_name', `%${filters.learner}%`);
  if (filters.centre) query = query.ilike('centre_name', `%${filters.centre}%`);
  if (filters.trainer) query = query.ilike('trainer_name', `%${filters.trainer}%`);
  if (filters.status) query = query.eq('status', filters.status);

  const { data, error } = await query;
  if (error) throw error;
  return data as AttendanceHistoryRow[];
}
