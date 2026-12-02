import 'expo-sqlite/localStorage/install';

import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { AppState } from 'react-native';

import type { Database } from './database.types';

export type AppSupabaseClient = SupabaseClient<Database>;

/** Only the publishable key ships with the app; RLS protects every table. */
export function createSupabaseClient(): AppSupabaseClient {
  const url = requireEnv('EXPO_PUBLIC_SUPABASE_URL', process.env.EXPO_PUBLIC_SUPABASE_URL);
  const publishableKey = requireEnv(
    'EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY',
    process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
  );

  const client = createClient<Database>(url, publishableKey, {
    auth: {
      storage: localStorage,
      autoRefreshToken: true,
      persistSession: true,
      detectSessionInUrl: false,
    },
  });

  refreshTokensOnlyWhileActive(client);
  return client;
}

function refreshTokensOnlyWhileActive(client: AppSupabaseClient): void {
  AppState.addEventListener('change', (state) => {
    if (state === 'active') client.auth.startAutoRefresh();
    else client.auth.stopAutoRefresh();
  });
}

// EXPO_PUBLIC_* values are inlined at build time, so each one must be
// read with its literal name above; this only reports a missing value.
function requireEnv(name: string, value: string | undefined): string {
  if (!value) throw new Error(`Missing ${name}. Copy .env.example to .env.local and fill it in.`);
  return value;
}
