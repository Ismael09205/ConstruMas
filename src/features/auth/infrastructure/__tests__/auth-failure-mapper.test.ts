import { toAuthFailure } from '../auth-failure-mapper';

describe('toAuthFailure', () => {
  it.each([
    ['invalid_credentials', 'invalid_credentials'],
    ['user_already_exists', 'email_taken'],
    ['email_exists', 'email_taken'],
    ['weak_password', 'weak_password'],
    ['email_address_invalid', 'invalid_email'],
    ['email_not_confirmed', 'email_not_confirmed'],
    ['over_email_send_rate_limit', 'rate_limited'],
    ['something_new', 'unknown'],
  ])('when Supabase answers %s, reports %s', (supabaseCode, expected) => {
    expect(toAuthFailure({ code: supabaseCode }).code).toBe(expected);
  });

  it('when the error has no code, reports unknown', () => {
    expect(toAuthFailure({}).code).toBe('unknown');
  });
});
