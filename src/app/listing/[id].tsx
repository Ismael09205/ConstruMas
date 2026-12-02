import { useLocalSearchParams } from 'expo-router';

import { ListingDetailScreen } from '@/features/listings/presentation/listing-detail-screen';
import type { ListingId } from '@/shared/domain/ids';

export default function ListingRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <ListingDetailScreen listingId={id as ListingId} />;
}
