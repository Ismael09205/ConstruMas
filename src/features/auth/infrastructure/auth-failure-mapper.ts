import { AuthFailure, type AuthFailureCode } from '../application/ports';

// Error codes documented by Supabase Auth; anything else is reported as unknown.
const SUPABASE_CODE_TO_FAILURE: Record<string, AuthFailureCode> = {
  invalid_credentials: 'invalid_credentials',
  user_already_exists: 'email_taken',
  email_exists: 'email_taken',
  weak_password: 'weak_password',
  email_address_invalid: 'invalid_email',
  email_not_confirmed: 'email_not_confirmed',
  over_email_send_rate_limit: 'rate_limited',
  over_request_rate_limit: 'rate_limited',
};

export function toAuthFailure(error: { code?: string }): AuthFailure {
  const code = error.code;
  const isKnown = code !== undefined && Object.hasOwn(SUPABASE_CODE_TO_FAILURE, code);
  return new AuthFailure(isKnown ? SUPABASE_CODE_TO_FAILURE[code] : 'unknown');
}
