import { GENERIC_ERROR_MESSAGE } from '@/shared/presentation/error-message';

import { AuthFailure, type AuthFailureCode } from '../application/ports';
import type { Role, SignUpIssue } from '../domain/profile';

export const ROLE_LABELS: Record<Role, string> = {
  vendor: 'Vendedor',
  customer: 'Comprador',
};

const AUTH_FAILURE_MESSAGES: Record<AuthFailureCode, string> = {
  invalid_credentials: 'Correo o contraseña incorrectos.',
  email_taken: 'Ya existe una cuenta con ese correo.',
  weak_password: 'La contraseña es muy débil. Usa al menos 6 caracteres.',
  invalid_email: 'El correo no es válido.',
  email_not_confirmed: 'Confirma tu correo antes de iniciar sesión.',
  rate_limited: 'Demasiados intentos. Espera un momento e inténtalo de nuevo.',
  unknown: GENERIC_ERROR_MESSAGE,
};

export const SIGN_UP_ISSUE_MESSAGES: Record<SignUpIssue, string> = {
  required: 'Este campo es obligatorio.',
  too_long: 'Es demasiado largo.',
  invalid_role: 'Elige si vas a vender o comprar.',
};

export function authErrorMessage(error: unknown): string {
  return error instanceof AuthFailure ? AUTH_FAILURE_MESSAGES[error.code] : GENERIC_ERROR_MESSAGE;
}
