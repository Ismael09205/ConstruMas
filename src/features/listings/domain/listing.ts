import type { Profile } from '@/features/auth/domain/profile';
import type { ListingId, UserId } from '@/shared/domain/ids';

import {
  CATEGORIES,
  CONDITIONS,
  UNITS,
  isOneOf,
  type Category,
  type Condition,
  type ListingStatus,
  type Unit,
} from './catalog';

export const TITLE_LENGTH = { min: 3, max: 120 } as const;
export const DESCRIPTION_MAX_LENGTH = 2000;
export const LOCATION_LENGTH = { min: 2, max: 120 } as const;
export const PHOTO_COUNT = { min: 1, max: 2 } as const;

export type ListingDraft = {
  title: string;
  description: string;
  category: Category;
  quantity: number;
  unit: Unit;
  condition: Condition;
  priceUsd: number;
  location: string;
};

export type ListingPhoto = { path: string; url: string };

export type Listing = ListingDraft & {
  id: ListingId;
  vendorId: UserId;
  vendorName: string;
  photos: ListingPhoto[];
  status: ListingStatus;
  createdAt: Date;
};

export type ListingIssue =
  | 'too_short'
  | 'too_long'
  | 'invalid_option'
  | 'must_be_positive'
  | 'must_not_be_negative';

export type ListingIssues = Partial<Record<keyof ListingDraft, ListingIssue>>;

export type PhotoCountIssue = 'photos_required' | 'too_many_photos';

export type ListingRule = 'only_vendors' | 'not_owner' | 'not_found';

export class ListingRuleError extends Error {
  constructor(readonly rule: ListingRule) {
    super(rule);
    this.name = 'ListingRuleError';
  }
}

export class InvalidListingError extends Error {
  constructor(
    readonly issues: ListingIssues,
    readonly photoIssue: PhotoCountIssue | null,
  ) {
    super('invalid_listing');
    this.name = 'InvalidListingError';
  }
}

export function assertValidListing(draft: ListingDraft, photoCount: number): void {
  const issues = validateListingDraft(draft);
  const photoIssue = validatePhotoCount(photoCount);
  if (hasIssues(issues) || photoIssue) throw new InvalidListingError(issues, photoIssue);
}

export function assertOwner(listing: Listing | null, actor: Profile): asserts listing is Listing {
  if (!listing) throw new ListingRuleError('not_found');
  if (listing.vendorId !== actor.id) throw new ListingRuleError('not_owner');
}

export function normalizeDraft(draft: ListingDraft): ListingDraft {
  return {
    ...draft,
    title: draft.title.trim(),
    description: draft.description.trim(),
    location: draft.location.trim(),
  };
}

export function validateListingDraft(draft: ListingDraft): ListingIssues {
  const issues: ListingIssues = {
    title: checkLength(draft.title, TITLE_LENGTH.min, TITLE_LENGTH.max),
    description: checkLength(draft.description, 0, DESCRIPTION_MAX_LENGTH),
    category: checkOption(CATEGORIES, draft.category),
    quantity: Number.isFinite(draft.quantity) && draft.quantity > 0 ? undefined : 'must_be_positive',
    unit: checkOption(UNITS, draft.unit),
    condition: checkOption(CONDITIONS, draft.condition),
    priceUsd: Number.isFinite(draft.priceUsd) && draft.priceUsd >= 0 ? undefined : 'must_not_be_negative',
    location: checkLength(draft.location, LOCATION_LENGTH.min, LOCATION_LENGTH.max),
  };
  return withoutEmptyEntries(issues);
}

export function validatePhotoCount(count: number): PhotoCountIssue | null {
  if (count < PHOTO_COUNT.min) return 'photos_required';
  if (count > PHOTO_COUNT.max) return 'too_many_photos';
  return null;
}

export function hasIssues(issues: object): boolean {
  return Object.keys(issues).length > 0;
}

function checkLength(value: string, min: number, max: number): ListingIssue | undefined {
  const length = value.trim().length;
  if (length < min) return 'too_short';
  if (length > max) return 'too_long';
  return undefined;
}

function checkOption(options: readonly string[], value: string): ListingIssue | undefined {
  return isOneOf(options, value) ? undefined : 'invalid_option';
}

function withoutEmptyEntries<Issues extends object>(issues: Issues): Issues {
  return Object.fromEntries(Object.entries(issues).filter(([, issue]) => issue !== undefined)) as Issues;
}
