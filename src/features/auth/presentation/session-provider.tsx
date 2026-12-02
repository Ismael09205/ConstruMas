import { createContext, use, useEffect, useState, type ReactNode } from 'react';

import { useServices } from '@/shared/presentation/app-services';

import type { Profile } from '../domain/profile';

export type Session =
  | { status: 'loading' }
  | { status: 'signed_out' }
  | { status: 'signed_in'; profile: Profile };

const SessionContext = createContext<Session | null>(null);

/** Single owner of the signed-in user: every screen reads the profile from here. */
export function SessionProvider({ children }: { children: ReactNode }) {
  const { auth } = useServices();
  const [session, setSession] = useState<Session>({ status: 'loading' });

  useEffect(() => {
    let currentUserId: string | null = null;
    return auth.gateway.onSessionChange(async (userId) => {
      // Token refreshes repeat the same user; only a different user reloads the profile.
      if (userId === currentUserId && userId !== null) return;
      currentUserId = userId;
      if (!userId) return setSession({ status: 'signed_out' });
      try {
        const profile = await auth.profiles.findById(userId);
        if (currentUserId !== userId) return;
        setSession(profile ? { status: 'signed_in', profile } : { status: 'signed_out' });
      } catch {
        if (currentUserId === userId) setSession({ status: 'signed_out' });
      }
    });
  }, [auth]);

  return <SessionContext value={session}>{children}</SessionContext>;
}

export function useSession(): Session {
  const session = use(SessionContext);
  if (!session) throw new Error('useSession must be used inside SessionProvider');
  return session;
}

/** For screens that the router only shows to signed-in users. */
export function useSignedInProfile(): Profile {
  const session = useSession();
  if (session.status !== 'signed_in') throw new Error('This screen requires a signed-in user');
  return session.profile;
}
