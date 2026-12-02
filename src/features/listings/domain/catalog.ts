// Codes must match the CHECK constraints in supabase/migrations.
export const CATEGORIES = [
  'tiles',
  'electrical',
  'drywall',
  'paint',
  'plumbing',
  'tools',
  'finishes',
  'other',
] as const;
export type Category = (typeof CATEGORIES)[number];

export const UNITS = ['unit', 'box', 'm2', 'm', 'roll', 'gallon', 'kg'] as const;
export type Unit = (typeof UNITS)[number];

export const CONDITIONS = ['new_sealed', 'new_opened', 'used_good'] as const;
export type Condition = (typeof CONDITIONS)[number];

export const LISTING_STATUSES = ['active', 'paused', 'sold'] as const;
export type ListingStatus = (typeof LISTING_STATUSES)[number];

export function isOneOf<Option extends string>(options: readonly Option[], value: string): value is Option {
  return (options as readonly string[]).includes(value);
}
