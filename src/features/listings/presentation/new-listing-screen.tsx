import { router } from 'expo-router';

import { useSignedInProfile } from '@/features/auth/presentation/session-provider';
import { useServices } from '@/shared/presentation/app-services';

import { ListingForm } from './listing-form';
import { EMPTY_LISTING_FORM } from './listing-form-values';

export function NewListingScreen() {
  const { listings } = useServices();
  const vendor = useSignedInProfile();

  return (
    <ListingForm
      initialValues={EMPTY_LISTING_FORM}
      initialPhotos={[]}
      submitTitle="Publicar"
      onSubmit={async (draft, photos) => {
        const photoUris = photos.flatMap((photo) => (photo.kind === 'local' ? [photo.uri] : []));
        const listingId = await listings.publish.execute({ vendor, draft, photoUris });
        router.replace(`/listing/${listingId}`);
      }}
    />
  );
}
