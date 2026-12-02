import { GENERIC_ERROR_MESSAGE } from '@/shared/presentation/error-message';

import { ListingRuleError } from '../domain/listing';
import { LISTING_RULE_MESSAGES } from './labels';

export function listingErrorMessage(error: unknown): string {
  return error instanceof ListingRuleError ? LISTING_RULE_MESSAGES[error.rule] : GENERIC_ERROR_MESSAGE;
}
