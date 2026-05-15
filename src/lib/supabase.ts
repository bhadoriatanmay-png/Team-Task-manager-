import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { getSupabaseConfig, isSupabaseConfigured } from './supabaseConfig';

export { isSupabaseConfigured, getSupabaseConfig, getSetupIssue, saveSupabaseUrl, isValidSupabaseUrl } from './supabaseConfig';
export type { SetupIssue } from './supabaseConfig';

const { url, key } = getSupabaseConfig();

export const supabase: SupabaseClient = isSupabaseConfigured()
  ? createClient(url, key)
  : (undefined as unknown as SupabaseClient);
