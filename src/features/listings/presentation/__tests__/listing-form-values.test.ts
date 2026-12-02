import type { ListingId, UserId } from '@/shared/domain/ids';

import type { Listing } from '../../domain/listing';
import { describeAmount, formatPriceUsd, formatQuantity } from '../labels';
import { EMPTY_LISTING_FORM, toFormValues, toListingDraft } from '../listing-form-values';

describe('toListingDraft', () => {
  it('when the quantity uses a decimal comma, parses "12,5" as 12.5', () => {
    const draft = toListingDraft({ ...EMPTY_LISTING_FORM, quantity: '12,5', priceUsd: '30' });

    expect(draft.quantity).toBe(12.5);
    expect(draft.priceUsd).toBe(30);
  });

  it('when number fields are empty, produces NaN so the domain reports them', () => {
    const draft = toListingDraft(EMPTY_LISTING_FORM);

    expect(draft.quantity).toBeNaN();
    expect(draft.priceUsd).toBeNaN();
  });

  it('when the price has letters, produces NaN instead of a partial number', () => {
    expect(toListingDraft({ ...EMPTY_LISTING_FORM, priceUsd: '12abc' }).priceUsd).toBeNaN();
  });
});

describe('toFormValues', () => {
  it('when editing a listing, fills the form with its text values', () => {
    const listing: Listing = {
      id: 'l-1' as ListingId,
      vendorId: 'v-1' as UserId,
      vendorName: 'Valeria',
      title: 'Pintura látex blanca',
      description: '2 galones sellados',
      category: 'paint',
      quantity: 2,
      unit: 'gallon',
      condition: 'new_sealed',
      priceUsd: 35.5,
      location: 'Lince',
      photos: [],
      status: 'active',
      createdAt: new Date(),
    };

    expect(toFormValues(listing)).toEqual({
      title: 'Pintura látex blanca',
      description: '2 galones sellados',
      category: 'paint',
      quantity: '2',
      unit: 'gallon',
      condition: 'new_sealed',
      priceUsd: '35.5',
      location: 'Lince',
    });
  });
});

describe('labels', () => {
  it('when formatting 120 dollars, shows US$ 120.00', () => {
    expect(formatPriceUsd(120)).toBe('US$ 120.00');
  });

  it('when formatting 8 boxes, shows the quantity with the unit label', () => {
    expect(formatQuantity(8, 'box')).toBe('8 caja(s)');
  });

  it('when describing 8 sealed boxes, joins amount and condition in plain words', () => {
    expect(describeAmount({ quantity: 8, unit: 'box', condition: 'new_sealed' })).toBe('8 caja(s), nuevo sellado');
  });
});
