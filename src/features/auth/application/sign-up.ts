import { validateSignUp, type SignUpData, type SignUpIssues } from '../domain/profile';
import type { AuthGateway, SignUpOutcome } from './ports';

export class InvalidSignUpError extends Error {
  constructor(readonly issues: SignUpIssues) {
    super('invalid_sign_up');
    this.name = 'InvalidSignUpError';
  }
}

export class SignUp {
  constructor(private readonly auth: AuthGateway) {}

  async execute(data: SignUpData): Promise<SignUpOutcome> {
    const cleanData = { ...data, fullName: data.fullName.trim(), email: data.email.trim() };
    const issues = validateSignUp(cleanData);
    if (Object.keys(issues).length > 0) throw new InvalidSignUpError(issues);
    return this.auth.signUp(cleanData);
  }
}
