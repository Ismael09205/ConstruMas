import type { Category, Condition, Unit } from '../domain/catalog';
import type { Listing, ListingDraft } from '../domain/listing';

/** What the form inputs hold: free text for numbers, null until an option is picked. */
export type ListingFormValues = {
  title: string;
  description: string;
  category: Category | null;
  quantity: string;
  unit: Unit | null;
  condition: Condition | null;
  priceUsd: string;
  location: string;
};

export const EMPTY_LISTING_FORM: ListingFormValues = {
  title: '',
  description: '',
  category: null,
  quantity: '',
  unit: null,
  condition: null,
  priceUsd: '',
  location: '',
};

const DECIMAL_NUMBER = /^\d+(\.\d+)?$/;

// Unpicked options become '' so the domain validation reports them as invalid_option.
export function toListingDraft(values: ListingFormValues): ListingDraft {
  return {
    title: values.title,
    description: values.description,
    category: (values.category ?? '') as Category,
    quantity: parseDecimal(values.quantity),
    unit: (values.unit ?? '') as Unit,
    condition: (values.condition ?? '') as Condition,
    priceUsd: parseDecimal(values.priceUsd),
    location: values.location,
  };
}

export function toFormValues(listing: Listing): ListingFormValues {
  return {
    title: listing.title,
    description: listing.description,
    category: listing.category,
    quantity: String(listing.quantity),
    unit: listing.unit,
    condition: listing.condition,
    priceUsd: String(listing.priceUsd),
    location: listing.location,
  };
}

function parseDecimal(text: string): number {
  const normalized = text.trim().replace(',', '.');
  return DECIMAL_NUMBER.test(normalized) ? Number(normalized) : Number.NaN;
}
