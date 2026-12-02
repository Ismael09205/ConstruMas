import { toListing, type ListingRowWithVendor } from '../listing-mapper';

const row: ListingRowWithVendor = {
  id: 'listing-1',
  vendor_id: 'vendor-1',
  title: 'Gypsum 1/2"',
  description: '6 planchas',
  category: 'drywall',
  quantity: 6,
  unit: 'unit',
  condition: 'new_sealed',
  price_usd: 48.5,
  location: 'San Isidro',
  photo_paths: ['vendor-1/a.jpg'],
  status: 'paused',
  created_at: '2026-12-01T10:00:00+00:00',
  updated_at: '2026-12-01T10:00:00+00:00',
  vendor: { full_name: 'Valeria' },
};

describe('toListing', () => {
  it('when mapping a row, converts snake_case columns and builds photo URLs', () => {
    const listing = toListing(row, (path) => `https://cdn/${path}`);

    expect(listing).toEqual({
      id: 'listing-1',
      vendorId: 'vendor-1',
      vendorName: 'Valeria',
      title: 'Gypsum 1/2"',
      description: '6 planchas',
      category: 'drywall',
      quantity: 6,
      unit: 'unit',
      condition: 'new_sealed',
      priceUsd: 48.5,
      location: 'San Isidro',
      photos: [{ path: 'vendor-1/a.jpg', url: 'https://cdn/vendor-1/a.jpg' }],
      status: 'paused',
      createdAt: new Date('2026-12-01T10:00:00Z'),
    });
  });

  it('when the vendor profile is not joined, leaves the vendor name empty', () => {
    expect(toListing({ ...row, vendor: null }, (path) => path).vendorName).toBe('');
  });
});
