import type { UserProfile } from '../types/profile';
import { supabase } from './supabase';

export async function getCurrentProfile(): Promise<UserProfile | null> {
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return null;
  }

  const { data, error } = await supabase
    .from('profiles')
    .select('id, full_name, role')
    .eq('id', user.id)
    .maybeSingle();

  if (error) {
    throw error;
  }

  return data as UserProfile | null;
}
