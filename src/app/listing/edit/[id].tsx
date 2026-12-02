import { useLocalSearchParams } from 'expo-router';

import { EditListingScreen } from '@/features/listings/presentation/edit-listing-screen';
import type { ListingId } from '@/shared/domain/ids';

export default function EditListingRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <EditListingScreen listingId={id as ListingId} />;
}
