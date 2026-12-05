/**
 * Règles de mot de passe de l'API (identiques à la webapp) :
 * 12 caractères minimum, une majuscule, une minuscule, un chiffre, un caractère spécial.
 */

export const PASSWORD_MIN_LENGTH = 12;

export const PASSWORD_RULES_MESSAGE =
  'Le mot de passe doit contenir : 12+ caractères, 1 majuscule, 1 minuscule, 1 chiffre, 1 caractère spécial';

export interface PasswordChecks {
  length: boolean;
  upper: boolean;
  lower: boolean;
  digit: boolean;
  special: boolean;
}

export interface PasswordStrength {
  checks: PasswordChecks;
  /** Nombre de règles respectées, de 0 à 5. */
  score: number;
  isValid: boolean;
}

export function getPasswordStrength(password: string): PasswordStrength {
  const checks: PasswordChecks = {
    length: password.length >= PASSWORD_MIN_LENGTH,
    upper: /[A-Z]/.test(password),
    lower: /[a-z]/.test(password),
    digit: /[0-9]/.test(password),
    special: /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password),
  };
  const score = Object.values(checks).filter(Boolean).length;
  return { checks, score, isValid: score === 5 };
}
