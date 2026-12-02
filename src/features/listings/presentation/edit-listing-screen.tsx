import { router } from 'expo-router';
import { useCallback } from 'react';

import { useSignedInProfile } from '@/features/auth/presentation/session-provider';
import type { ListingId } from '@/shared/domain/ids';
import { useServices } from '@/shared/presentation/app-services';
import { LoadingState, MessageState } from '@/shared/presentation/components/centered-state';
import { GENERIC_ERROR_MESSAGE } from '@/shared/presentation/error-message';
import { useAsyncData } from '@/shared/presentation/use-async-data';

import { ListingForm } from './listing-form';
import { toFormValues } from './listing-form-values';

export function EditListingScreen({ listingId }: { listingId: ListingId }) {
  const { listings } = useServices();
  const editor = useSignedInProfile();
  const load = useCallback(() => listings.repository.findById(listingId), [listings, listingId]);
  const { data: listing, error, isLoading, reload } = useAsyncData(load);

  if (isLoading && !listing) return <LoadingState />;
  if (error) return <MessageState message={GENERIC_ERROR_MESSAGE} actionTitle="Reintentar" onAction={reload} />;
  if (!listing) return <MessageState message="La publicación ya no existe." />;

  return (
    <ListingForm
      key={listing.id}
      initialValues={toFormValues(listing)}
      initialPhotos={listing.photos.map((photo) => ({ kind: 'stored', path: photo.path, previewUri: photo.url }))}
      submitTitle="Guardar cambios"
      onSubmit={async (draft, photos) => {
        await listings.edit.execute({ editor, listingId, draft, photos });
        router.back();
      }}
    />
  );
}
