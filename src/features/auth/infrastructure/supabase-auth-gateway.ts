import type { SignUpData } from '@/features/auth/domain/profile';
import type { Unsubscribe, UserId } from '@/shared/domain/ids';
import type { AppSupabaseClient } from '@/shared/infrastructure/supabase/client';

import type { AuthGateway, SignUpOutcome } from '../application/ports';
import { toAuthFailure } from './auth-failure-mapper';

export class SupabaseAuthGateway implements AuthGateway {
  constructor(private readonly client: AppSupabaseClient) {}

  async signUp({ fullName, email, password, role }: SignUpData): Promise<SignUpOutcome> {
    // full_name and role are read once by the on_auth_user_created trigger to
    // create the profile; authorization later reads public.profiles, never metadata.
    const { data, error } = await this.client.auth.signUp({
      email,
      password,
      options: { data: { full_name: fullName, role } },
    });
    if (error) throw toAuthFailure(error);
    return data.session ? 'signed_in' : 'confirmation_required';
  }

  async signIn(email: string, password: string): Promise<void> {
    const { error } = await this.client.auth.signInWithPassword({ email: email.trim(), password });
    if (error) throw toAuthFailure(error);
  }

  async signOut(): Promise<void> {
    const { error } = await this.client.auth.signOut();
    if (error) throw toAuthFailure(error);
  }

  onSessionChange(listener: (userId: UserId | null) => void): Unsubscribe {
    const { data } = this.client.auth.onAuthStateChange((_event, session) => {
      // Deferred: Supabase warns against awaiting other client calls inside this callback.
      setTimeout(() => listener((session?.user.id as UserId | undefined) ?? null), 0);
    });
    return () => data.subscription.unsubscribe();
  }
}
