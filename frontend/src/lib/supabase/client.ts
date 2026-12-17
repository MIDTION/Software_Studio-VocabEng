'use client';

import { createClient, type SupabaseClient } from '@supabase/supabase-js';

let browserClient: SupabaseClient | undefined;

/** Call only from browser effects or event handlers, never during SSR. */
export function getBrowserClient() {
  if (typeof window === 'undefined') throw new Error('Browser only');
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) throw new Error('Configure Supabase in .env.local first');
  return browserClient ??= createClient(url, key);
}
