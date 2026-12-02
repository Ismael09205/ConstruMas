import type { Unsubscribe, UserId } from '@/shared/domain/ids';

import type { Profile, SignUpData } from '../domain/profile';

/** Supabase may require e-mail confirmation before the first session exists. */
export type SignUpOutcome = 'signed_in' | 'confirmation_required';

export type AuthFailureCode =
  | 'invalid_credentials'
  | 'email_taken'
  | 'weak_password'
  | 'invalid_email'
  | 'email_not_confirmed'
  | 'rate_limited'
  | 'unknown';

export class AuthFailure extends Error {
  constructor(readonly code: AuthFailureCode) {
    super(code);
    this.name = 'AuthFailure';
  }
}

export interface AuthGateway {
  signUp(data: SignUpData): Promise<SignUpOutcome>;
  signIn(email: string, password: string): Promise<void>;
  signOut(): Promise<void>;
  /** Fires immediately with the current user (or null) and on every change. */
  onSessionChange(listener: (userId: UserId | null) => void): Unsubscribe;
}

export interface ProfileRepository {
  findById(id: UserId): Promise<Profile | null>;
}
