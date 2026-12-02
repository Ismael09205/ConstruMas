import type { Profile, Role } from '@/features/auth/domain/profile';
import type { UserId } from '@/shared/domain/ids';
import type { AppSupabaseClient } from '@/shared/infrastructure/supabase/client';
import { throwIfError } from '@/shared/infrastructure/supabase/unwrap';

import type { ProfileRepository } from '../application/ports';

export class SupabaseProfileRepository implements ProfileRepository {
  constructor(private readonly client: AppSupabaseClient) {}

  async findById(id: UserId): Promise<Profile | null> {
    const response = await this.client.from('profiles').select('id, full_name, role').eq('id', id).maybeSingle();
    throwIfError(response);
    if (!response.data) return null;
    return {
      id: response.data.id as UserId,
      fullName: response.data.full_name,
      role: response.data.role as Role,
    };
  }
}
