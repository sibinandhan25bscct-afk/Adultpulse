import { supabase } from './supabase';
import type { AppNotification, NotificationType } from '../types/notification';

export async function listNotifications() {
  const { data, error } = await supabase
    .from('notifications')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data as AppNotification[];
}

export async function markNotificationRead(id: string) {
  const { error } = await supabase
    .from('notifications')
    .update({ read_at: new Date().toISOString() })
    .eq('id', id)
    .is('read_at', null);
  if (error) throw error;
}

export async function createNotification(input: {
  recipient_id: string;
  title: string;
  message: string;
  type: NotificationType;
}) {
  const { data, error } = await supabase
    .from('notifications')
    .insert(input)
    .select()
    .single();
  if (error) throw error;
  return data as AppNotification;
}
