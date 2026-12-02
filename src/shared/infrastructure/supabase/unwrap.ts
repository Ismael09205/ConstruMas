type SupabaseResult<Data> = {
  data: Data | null;
  error: { message: string; code?: string } | null;
};

export class SupabaseRequestError extends Error {
  constructor(
    message: string,
    readonly code: string | undefined,
  ) {
    super(message);
    this.name = 'SupabaseRequestError';
  }
}

/** Turns Supabase's `{ data, error }` pair into a value or a thrown error. */
export function unwrap<Data>({ data, error }: SupabaseResult<Data>): Data {
  if (error) throw new SupabaseRequestError(error.message, error.code);
  if (data === null) throw new SupabaseRequestError('Empty response', undefined);
  return data;
}

export function throwIfError({ error }: { error: { message: string; code?: string } | null }): void {
  if (error) throw new SupabaseRequestError(error.message, error.code);
}
