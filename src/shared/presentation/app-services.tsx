import { createContext, use, type ReactNode } from 'react';

import type { AuthGateway, ProfileRepository } from '@/features/auth/application/ports';
import type { SignUp } from '@/features/auth/application/sign-up';
import type { ConversationRepository, MessageRepository } from '@/features/chat/application/ports';
import type { SendMessage } from '@/features/chat/application/send-message';
import type { StartConversation } from '@/features/chat/application/start-conversation';
import type { DeleteListing } from '@/features/listings/application/delete-listing';
import type { EditListing } from '@/features/listings/application/edit-listing';
import type { ListingRepository } from '@/features/listings/application/ports';
import type { PublishListing } from '@/features/listings/application/publish-listing';

/**
 * Everything the screens may call. Use cases hold the rules; plain reads and
 * single-step writes the database already protects (RLS) go to the ports.
 * Only the composition root builds this object.
 */
export type AppServices = {
  auth: { gateway: AuthGateway; profiles: ProfileRepository; signUp: SignUp };
  listings: {
    repository: ListingRepository;
    publish: PublishListing;
    edit: EditListing;
    remove: DeleteListing;
  };
  chat: {
    conversations: ConversationRepository;
    messages: MessageRepository;
    start: StartConversation;
    send: SendMessage;
  };
};

const AppServicesContext = createContext<AppServices | null>(null);

export function AppServicesProvider({ services, children }: { services: AppServices; children: ReactNode }) {
  return <AppServicesContext value={services}>{children}</AppServicesContext>;
}

export function useServices(): AppServices {
  const services = use(AppServicesContext);
  if (!services) throw new Error('useServices must be used inside AppServicesProvider');
  return services;
}
