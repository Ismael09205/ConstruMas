import type { Profile } from '@/features/auth/domain/profile';
import type { ConversationId, UserId } from '@/shared/domain/ids';

import {
  ChatRuleError,
  assertCanStartConversation,
  canStartConversation,
  counterpartName,
  normalizeMessageBody,
  type Conversation,
} from '../conversation';

const customer: Profile = { id: 'buyer-1' as UserId, fullName: 'Carlos', role: 'customer' };
const vendor: Profile = { id: 'vendor-1' as UserId, fullName: 'Valeria', role: 'vendor' };

describe('assertCanStartConversation', () => {
  it('when a customer contacts an active listing, allows it', () => {
    expect(() => assertCanStartConversation({ status: 'active' }, customer)).not.toThrow();
  });

  it('when a vendor tries to start a chat, rejects with only_customers', () => {
    expect(() => assertCanStartConversation({ status: 'active' }, vendor)).toThrow(
      new ChatRuleError('only_customers'),
    );
  });

  it('when the listing is sold, rejects with listing_unavailable', () => {
    expect(() => assertCanStartConversation({ status: 'sold' }, customer)).toThrow(
      new ChatRuleError('listing_unavailable'),
    );
  });
});

describe('canStartConversation', () => {
  it('when a customer views an active listing, returns true', () => {
    expect(canStartConversation({ status: 'active' }, customer)).toBe(true);
  });

  it('when a customer views a paused listing, returns false', () => {
    expect(canStartConversation({ status: 'paused' }, customer)).toBe(false);
  });
});

describe('normalizeMessageBody', () => {
  it('when the body has surrounding spaces, trims them', () => {
    expect(normalizeMessageBody('  hola  ')).toBe('hola');
  });

  it('when the body is only spaces, rejects with empty_message', () => {
    expect(() => normalizeMessageBody('   ')).toThrow(new ChatRuleError('empty_message'));
  });

  it('when the body has 2001 characters, rejects with message_too_long', () => {
    expect(() => normalizeMessageBody('a'.repeat(2001))).toThrow(new ChatRuleError('message_too_long'));
  });
});

describe('counterpartName', () => {
  const conversation: Conversation = {
    id: 'c-1' as ConversationId,
    listingId: 'l-1' as Conversation['listingId'],
    listingTitle: 'Cable 2.5mm',
    buyerId: customer.id,
    buyerName: customer.fullName,
    vendorId: vendor.id,
    vendorName: vendor.fullName,
  };

  it('when the buyer views the chat, shows the vendor name', () => {
    expect(counterpartName(conversation, customer.id)).toBe('Valeria');
  });

  it('when the vendor views the chat, shows the buyer name', () => {
    expect(counterpartName(conversation, vendor.id)).toBe('Carlos');
  });
});
