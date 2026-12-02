import { validateListingDraft, validatePhotoCount, type ListingDraft } from '../listing';

const validDraft: ListingDraft = {
  title: 'Porcelanato 60x60 gris',
  description: '8 cajas selladas sobrantes de obra',
  category: 'tiles',
  quantity: 8,
  unit: 'box',
  condition: 'new_sealed',
  priceUsd: 120,
  location: 'Miraflores, Lima',
};

describe('validateListingDraft', () => {
  it('when every field is valid, reports no issues', () => {
    expect(validateListingDraft(validDraft)).toEqual({});
  });

  it('when the title has 2 characters, reports it as too short', () => {
    expect(validateListingDraft({ ...validDraft, title: ' ab ' })).toEqual({ title: 'too_short' });
  });

  it('when the title has 121 characters, reports it as too long', () => {
    expect(validateListingDraft({ ...validDraft, title: 'a'.repeat(121) })).toEqual({ title: 'too_long' });
  });

  it('when the description has 2001 characters, reports it as too long', () => {
    expect(validateListingDraft({ ...validDraft, description: 'a'.repeat(2001) })).toEqual({
      description: 'too_long',
    });
  });

  it('when category, unit and condition are unknown codes, reports each as an invalid option', () => {
    const draft = { ...validDraft, category: 'wood', unit: 'ton', condition: 'broken' } as unknown as ListingDraft;
    expect(validateListingDraft(draft)).toEqual({
      category: 'invalid_option',
      unit: 'invalid_option',
      condition: 'invalid_option',
    });
  });

  it('when quantity is 0, reports it must be positive', () => {
    expect(validateListingDraft({ ...validDraft, quantity: 0 })).toEqual({ quantity: 'must_be_positive' });
  });

  it('when quantity is not a number, reports it must be positive', () => {
    expect(validateListingDraft({ ...validDraft, quantity: Number.NaN })).toEqual({ quantity: 'must_be_positive' });
  });

  it('when price is 0, accepts it as a free giveaway', () => {
    expect(validateListingDraft({ ...validDraft, priceUsd: 0 })).toEqual({});
  });

  it('when price is -1, reports it must not be negative', () => {
    expect(validateListingDraft({ ...validDraft, priceUsd: -1 })).toEqual({ priceUsd: 'must_not_be_negative' });
  });

  it('when location is blank, reports it as too short', () => {
    expect(validateListingDraft({ ...validDraft, location: '   ' })).toEqual({ location: 'too_short' });
  });
});

describe('validatePhotoCount', () => {
  it('when there is no photo, requires at least one', () => {
    expect(validatePhotoCount(0)).toBe('photos_required');
  });

  it('when there are 2 photos, accepts them', () => {
    expect(validatePhotoCount(2)).toBeNull();
  });

  it('when there are 3 photos, reports too many', () => {
    expect(validatePhotoCount(3)).toBe('too_many_photos');
  });
});
