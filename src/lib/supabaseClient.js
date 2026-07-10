import { createClient } from '@supabase/supabase-js';
import { appConfig } from '@/config/appConfig';

const { url: supabaseUrl, publishableKey: supabasePublishableKey, bucket } = appConfig.supabase;

export const supabase = createClient(supabaseUrl, supabasePublishableKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
    flowType: 'pkce',
  },
});

export const SUPABASE_BUCKET = bucket;