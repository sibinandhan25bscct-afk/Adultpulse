import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';

import { env, isSupabaseConfigured } from '../config/env';

if (!isSupabaseConfigured) {
  console.warn('Supabase is not configured. Add EXPO_PUBLIC_* values to mobile/.env.');
}

export const supabase = createClient(
  env.supabaseUrl ?? 'https://placeholder.supabase.co',
  env.supabasePublishableKey ?? 'placeholder',
  {
    auth: {
      storage: AsyncStorage,
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: false,
    },
  },
);
