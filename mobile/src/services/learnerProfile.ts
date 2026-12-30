import { supabase } from './supabase';
import type { Learner } from '../types/learner';
import type { AttendanceRecord } from '../types/attendance';

export type LearnerProfileDetails = {
  learner: Learner;
  attendance: AttendanceRecord[];
};

export async function getOwnLearnerProfile(): Promise<LearnerProfileDetails | null> {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user?.email) return null;

  const { data: learner, error: learnerError } = await supabase
    .from('learners')
    .select('id, full_name, email, phone, status, created_by, created_at')
    .ilike('email', user.email)
    .maybeSingle();
  if (learnerError) throw learnerError;
  if (!learner) return null;

  const { data: attendance, error: attendanceError } = await supabase
    .from('attendance_records')
    .select('*')
    .eq('learner_id', learner.id)
    .order('session_date', { ascending: false });
  if (attendanceError) throw attendanceError;

  return {
    learner: learner as Learner,
    attendance: (attendance ?? []) as AttendanceRecord[],
  };
}

export async function updateOwnLearnerProfile(input: {
  full_name: string;
  phone: string | null;
}) {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user?.email) throw new Error('Authentication required.');

  const { data, error } = await supabase
    .from('learners')
    .update({
      full_name: input.full_name,
      phone: input.phone,
    })
    .ilike('email', user.email)
    .select('id, full_name, email, phone, status, created_by, created_at')
    .single();

  if (error) throw error;
  return data as Learner;
}
