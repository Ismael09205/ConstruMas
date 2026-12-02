import type { Profile } from '@/features/auth/domain/profile';
import type { ConversationId, ListingId, MessageId, UserId } from '@/shared/domain/ids';

import { ChatRuleError, type Message } from '../../domain/conversation';
import type { ConversationRepository, MessageRepository } from '../ports';
import { SendMessage } from '../send-message';
import { StartConversation } from '../start-conversation';

const buyer: Profile = { id: 'buyer-1' as UserId, fullName: 'Carlos', role: 'customer' };
const listing = { id: 'listing-1' as ListingId, vendorId: 'vendor-1' as UserId, status: 'active' as const };

function createConversationRepository(): jest.Mocked<ConversationRepository> {
  return {
    findByListingAndBuyer: jest.fn().mockResolvedValue(null),
    create: jest.fn().mockResolvedValue('conv-new' as ConversationId),
    findById: jest.fn(),
    listForUser: jest.fn(),
  };
}

describe('StartConversation', () => {
  it('when the buyer has no chat for the listing yet, creates one with the listing vendor', async () => {
    const conversations = createConversationRepository();

    const id = await new StartConversation(conversations).execute({ buyer, listing });

    expect(id).toBe('conv-new');
    expect(conversations.create).toHaveBeenCalledWith(listing.id, buyer.id, listing.vendorId);
  });

  it('when the buyer already chats about the listing, reuses that conversation', async () => {
    const conversations = createConversationRepository();
    conversations.findByListingAndBuyer.mockResolvedValue('conv-old' as ConversationId);

    const id = await new StartConversation(conversations).execute({ buyer, listing });

    expect(id).toBe('conv-old');
    expect(conversations.create).not.toHaveBeenCalled();
  });

  it('when the listing is paused, rejects with listing_unavailable', async () => {
    const conversations = createConversationRepository();

    const starting = new StartConversation(conversations).execute({
      buyer,
      listing: { ...listing, status: 'paused' },
    });

    await expect(starting).rejects.toEqual(new ChatRuleError('listing_unavailable'));
  });
});

describe('SendMessage', () => {
  it('when the body has spaces around it, sends the trimmed text', async () => {
    const sent: Message = {
      id: 'm-1' as MessageId,
      conversationId: 'conv-1' as ConversationId,
      senderId: buyer.id,
      body: '¿Sigue disponible?',
      sentAt: new Date(),
    };
    const messages: jest.Mocked<MessageRepository> = {
      listByConversation: jest.fn(),
      send: jest.fn().mockResolvedValue(sent),
      subscribe: jest.fn(),
    };

    const result = await new SendMessage(messages).execute({
      conversationId: sent.conversationId,
      senderId: buyer.id,
      body: '  ¿Sigue disponible?  ',
    });

    expect(messages.send).toHaveBeenCalledWith(sent.conversationId, buyer.id, '¿Sigue disponible?');
    expect(result).toBe(sent);
  });

  it('when the body is blank, rejects with empty_message and sends nothing', async () => {
    const messages: jest.Mocked<MessageRepository> = {
      listByConversation: jest.fn(),
      send: jest.fn(),
      subscribe: jest.fn(),
    };

    const sending = new SendMessage(messages).execute({
      conversationId: 'conv-1' as ConversationId,
      senderId: buyer.id,
      body: '   ',
    });

    await expect(sending).rejects.toEqual(new ChatRuleError('empty_message'));
    expect(messages.send).not.toHaveBeenCalled();
  });
});
