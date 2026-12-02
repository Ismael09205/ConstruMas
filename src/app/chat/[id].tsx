import { useLocalSearchParams } from 'expo-router';

import { ChatScreen } from '@/features/chat/presentation/chat-screen';
import type { ConversationId } from '@/shared/domain/ids';

export default function ChatRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <ChatScreen conversationId={id as ConversationId} />;
}
