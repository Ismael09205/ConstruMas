import type { ConversationId, Unsubscribe, UserId } from '@/shared/domain/ids';
import type { AppSupabaseClient } from '@/shared/infrastructure/supabase/client';
import type { TableRow } from '@/shared/infrastructure/supabase/database.types';
import { unwrap } from '@/shared/infrastructure/supabase/unwrap';

import type { MessageRepository } from '../application/ports';
import type { Message } from '../domain/conversation';
import { toMessage } from './chat-mappers';

export class SupabaseMessageRepository implements MessageRepository {
  constructor(private readonly client: AppSupabaseClient) {}

  async listByConversation(conversationId: ConversationId): Promise<Message[]> {
    const response = await this.client
      .from('messages')
      .select('*')
      .eq('conversation_id', conversationId)
      .order('created_at', { ascending: true });
    return unwrap(response).map(toMessage);
  }

  async send(conversationId: ConversationId, senderId: UserId, body: string): Promise<Message> {
    const response = await this.client
      .from('messages')
      .insert({ conversation_id: conversationId, sender_id: senderId, body })
      .select('*')
      .single();
    return toMessage(unwrap(response));
  }

  // Realtime postgres_changes checks the messages RLS policy for each subscriber,
  // so only the two participants receive these events.
  subscribe(conversationId: ConversationId, onMessage: (message: Message) => void): Unsubscribe {
    const channel = this.client
      .channel(`messages:${conversationId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'messages',
          filter: `conversation_id=eq.${conversationId}`,
        },
        (payload) => onMessage(toMessage(payload.new as TableRow<'messages'>)),
      )
      .subscribe();
    return () => {
      void this.client.removeChannel(channel);
    };
  }
}
