import type { UserId } from '@/shared/domain/ids';

export const ROLES = ['vendor', 'customer'] as const;
export type Role = (typeof ROLES)[number];

export const FULL_NAME_MAX_LENGTH = 120;

export type Profile = {
  id: UserId;
  fullName: string;
  role: Role;
};

export type SignUpData = {
  fullName: string;
  email: string;
  password: string;
  role: Role;
};

export type SignUpIssue = 'required' | 'too_long' | 'invalid_role';
export type SignUpIssues = Partial<Record<keyof SignUpData, SignUpIssue>>;

export function isVendor(profile: Profile): boolean {
  return profile.role === 'vendor';
}

export function validateSignUp(data: SignUpData): SignUpIssues {
  const issues: SignUpIssues = {};
  const fullName = data.fullName.trim();
  if (fullName.length === 0) issues.fullName = 'required';
  if (fullName.length > FULL_NAME_MAX_LENGTH) issues.fullName = 'too_long';
  if (data.email.trim().length === 0) issues.email = 'required';
  if (data.password.length === 0) issues.password = 'required';
  if (!(ROLES as readonly string[]).includes(data.role)) issues.role = 'invalid_role';
  return issues;
}
