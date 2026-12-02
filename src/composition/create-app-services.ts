import { SignUp } from '@/features/auth/application/sign-up';
import { SupabaseAuthGateway } from '@/features/auth/infrastructure/supabase-auth-gateway';
import { SupabaseProfileRepository } from '@/features/auth/infrastructure/supabase-profile-repository';
import { SendMessage } from '@/features/chat/application/send-message';
import { StartConversation } from '@/features/chat/application/start-conversation';
import { SupabaseConversationRepository } from '@/features/chat/infrastructure/supabase-conversation-repository';
import { SupabaseMessageRepository } from '@/features/chat/infrastructure/supabase-message-repository';
import { DeleteListing } from '@/features/listings/application/delete-listing';
import { EditListing } from '@/features/listings/application/edit-listing';
import { PublishListing } from '@/features/listings/application/publish-listing';
import {
  CloudinaryListingPhotoStorage,
  cloudinaryPhotoUrl,
  isCloudinaryPath,
} from '@/features/listings/infrastructure/cloudinary-listing-photo-storage';
import {
  SupabaseListingPhotoStorage,
  listingPhotoUrl,
} from '@/features/listings/infrastructure/supabase-listing-photo-storage';
import { SupabaseListingRepository } from '@/features/listings/infrastructure/supabase-listing-repository';
import { readCloudinaryConfig } from '@/shared/infrastructure/cloudinary/config';
import { createSupabaseClient } from '@/shared/infrastructure/supabase/client';
import type { AppServices } from '@/shared/presentation/app-services';

/**
 * Composition root: the only module that knows which implementation backs
 * each port. Swapping Supabase for another backend only changes this file.
 */
export function createAppServices(): AppServices {
  const client = createSupabaseClient();

  const authGateway = new SupabaseAuthGateway(client);
  // Photos: new uploads go to Cloudinary; older Supabase Storage photos keep working.
  const cloudinary = readCloudinaryConfig();
  const legacyPhotoStorage = new SupabaseListingPhotoStorage(client);
  const photoStorage = new CloudinaryListingPhotoStorage(cloudinary, client, legacyPhotoStorage);
  const listingRepository = new SupabaseListingRepository(client, (path) =>
    isCloudinaryPath(path) ? cloudinaryPhotoUrl(cloudinary.cloudName, path) : listingPhotoUrl(client, path),
  );
  const conversations = new SupabaseConversationRepository(client);
  const messages = new SupabaseMessageRepository(client);

  return {
    auth: {
      gateway: authGateway,
      profiles: new SupabaseProfileRepository(client),
      signUp: new SignUp(authGateway),
    },
    listings: {
      repository: listingRepository,
      publish: new PublishListing(listingRepository, photoStorage),
      edit: new EditListing(listingRepository, photoStorage),
      remove: new DeleteListing(listingRepository, photoStorage),
    },
    chat: {
      conversations,
      messages,
      start: new StartConversation(conversations),
      send: new SendMessage(messages),
    },
  };
}
