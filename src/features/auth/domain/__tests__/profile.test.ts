import { validateSignUp, type SignUpData } from '../profile';

const validSignUp: SignUpData = {
  fullName: 'Ana Torres',
  email: 'ana@example.com',
  password: 'secreta123',
  role: 'vendor',
};

describe('validateSignUp', () => {
  it('when name and role are valid, reports no issues', () => {
    expect(validateSignUp(validSignUp)).toEqual({});
  });

  it('when the name is only spaces, reports it as required', () => {
    expect(validateSignUp({ ...validSignUp, fullName: '   ' })).toEqual({ fullName: 'required' });
  });

  it('when the name has 121 characters, reports it as too long', () => {
    expect(validateSignUp({ ...validSignUp, fullName: 'a'.repeat(121) })).toEqual({ fullName: 'too_long' });
  });

  it('when the role is "admin", reports an invalid role', () => {
    const data = { ...validSignUp, role: 'admin' } as unknown as SignUpData;
    expect(validateSignUp(data)).toEqual({ role: 'invalid_role' });
  });

  it('when the email is blank, reports it as required', () => {
    expect(validateSignUp({ ...validSignUp, email: ' ' })).toEqual({ email: 'required' });
  });

  // Password strength and email format are decided by Supabase Auth, not duplicated here.
  it('when the password is empty, reports it as required', () => {
    expect(validateSignUp({ ...validSignUp, password: '' })).toEqual({ password: 'required' });
  });
});
