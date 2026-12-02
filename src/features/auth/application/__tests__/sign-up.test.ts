import type { SignUpData } from '../../domain/profile';
import type { AuthGateway } from '../ports';
import { InvalidSignUpError, SignUp } from '../sign-up';

const data: SignUpData = {
  fullName: '  Ana Torres ',
  email: ' ana@example.com ',
  password: 'secreta123',
  role: 'customer',
};

function createGateway(): jest.Mocked<AuthGateway> {
  return {
    signUp: jest.fn().mockResolvedValue('confirmation_required'),
    signIn: jest.fn(),
    signOut: jest.fn(),
    onSessionChange: jest.fn(),
  };
}

describe('SignUp', () => {
  it('when the data is valid, registers the trimmed name and email and returns the outcome', async () => {
    const gateway = createGateway();

    const outcome = await new SignUp(gateway).execute(data);

    expect(outcome).toBe('confirmation_required');
    expect(gateway.signUp).toHaveBeenCalledWith({ ...data, fullName: 'Ana Torres', email: 'ana@example.com' });
  });

  it('when the name is blank, rejects with its issues and does not call Supabase', async () => {
    const gateway = createGateway();

    const signingUp = new SignUp(gateway).execute({ ...data, fullName: ' ' });

    await expect(signingUp).rejects.toEqual(new InvalidSignUpError({ fullName: 'required' }));
    expect(gateway.signUp).not.toHaveBeenCalled();
  });
});
