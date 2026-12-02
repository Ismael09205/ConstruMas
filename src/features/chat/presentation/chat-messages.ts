import { GENERIC_ERROR_MESSAGE } from '@/shared/presentation/error-message';

import { ChatRuleError, type ChatRule } from '../domain/conversation';

const CHAT_RULE_MESSAGES: Record<ChatRule, string> = {
  only_customers: 'Solo los compradores pueden iniciar una conversación.',
  listing_unavailable: 'Esta publicación ya no está disponible.',
  empty_message: 'Escribe un mensaje.',
  message_too_long: 'El mensaje es demasiado largo.',
};

export function chatErrorMessage(error: unknown): string {
  return error instanceof ChatRuleError ? CHAT_RULE_MESSAGES[error.rule] : GENERIC_ERROR_MESSAGE;
}
