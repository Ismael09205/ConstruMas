import { toConversation, toMessage } from '../chat-mappers';

describe('toMessage', () => {
  it('when mapping a message row, converts columns and parses the date', () => {
    expect(
      toMessage({
        id: 'm-1',
        conversation_id: 'c-1',
        sender_id: 'u-1',
        body: 'Hola',
        created_at: '2026-12-01T10:00:00+00:00',
      }),
    ).toEqual({
      id: 'm-1',
      conversationId: 'c-1',
      senderId: 'u-1',
      body: 'Hola',
      sentAt: new Date('2026-12-01T10:00:00Z'),
    });
  });
});

describe('toConversation', () => {
  it('when mapping a joined row, takes the listing title and both participant names', () => {
    expect(
      toConversation({
        id: 'c-1',
        listing_id: 'l-1',
        buyer_id: 'b-1',
        vendor_id: 'v-1',
        listing: { title: 'Pintura látex' },
        buyer: { full_name: 'Carlos' },
        vendor: { full_name: 'Valeria' },
      }),
    ).toEqual({
      id: 'c-1',
      listingId: 'l-1',
      listingTitle: 'Pintura látex',
      buyerId: 'b-1',
      buyerName: 'Carlos',
      vendorId: 'v-1',
      vendorName: 'Valeria',
    });
  });
});
