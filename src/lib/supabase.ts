import { createClient } from '@supabase/supabase-js';

// Using the credentials provided by the user as fallbacks
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://jliobeezoezwcjegixmi.supabase.co';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'sb_publishable_BSUQJdIW1wlavYtSuM4wVw_tBmC0Wwk';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
