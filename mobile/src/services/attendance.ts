import { supabase } from './supabase';
import type { AttendanceRecord, AttendanceStatus } from '../types/attendance';

export type AttendanceInput = {
  learner_id: string;
  session_name: string;
  session_date: string;
  status: AttendanceStatus;
  notes?: string;
};

export async function saveAttendance(input: AttendanceInput) {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error('Authentication required.');

  const { data, error } = await supabase
    .from('attendance_records')
    .upsert(
      { ...input, trainer_id: user.id, notes: input.notes?.trim() || null },
      { onConflict: 'learner_id,session_name,session_date' },
    )
    .select()
    .single();

  if (error) {
    if (error.code === '23505') {
      throw new Error('Attendance already exists for this learner and session.');
    }
    throw error;
  }

  return data as AttendanceRecord;
}

export async function listAttendanceForSession(sessionName: string, sessionDate: string) {
  const { data, error } = await supabase
    .from('attendance_records')
    .select('*')
    .eq('session_name', sessionName)
    .eq('session_date', sessionDate)
    .order('created_at', { ascending: true });

  if (error) throw error;
  return data as AttendanceRecord[];
}

export function subscribeToAttendance(
  onChange: () => void,
  onStatus: (status: 'SUBSCRIBED' | 'TIMED_OUT' | 'CLOSED' | 'CHANNEL_ERROR') => void,
) {
  const channel = supabase
    .channel('attendance-realtime')
    .on(
      'postgres_changes',
      { event: '*', schema: 'public', table: 'attendance_records' },
      onChange,
    )
    .subscribe((status) => onStatus(status));

  return () => {
    supabase.removeChannel(channel);
  };
}
