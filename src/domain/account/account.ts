import { isValidEmail } from '@/lib/validation';

export interface User {
  email: string;
  /** Data ISO 8601 do primeiro acesso. */
  since: string;
}

/** Dados pessoais editáveis em "Detalhes da conta". */
export interface Profile {
  firstName: string;
  lastName: string;
  phone: string;
  /** AAAA-MM-DD ou vazio. */
  birthDate: string;
  /** Aceita receber novidades e promoções. */
  newsletter: boolean;
}

export const emptyProfile = (): Profile => ({
  firstName: '',
  lastName: '',
  phone: '',
  birthDate: '',
  newsletter: false,
});

export type ProfileField = keyof Profile | 'email' | 'currentPassword' | 'newPassword' | 'confirm';

export interface FieldError {
  field: ProfileField;
  message: string;
}

export const MIN_PASSWORD_LENGTH = 8;

/** Telefone brasileiro com DDD: 10 ou 11 dígitos. */
export const isValidPhone = (value: string) => /^\d{10,11}$/.test(value.replace(/\D/g, ''));

/** Formata enquanto digita: (18) 99999-0000. */
export const formatPhone = (value: string) => {
  const digits = value.replace(/\D/g, '').slice(0, 11);
  if (digits.length <= 2) return digits.length ? `(${digits}` : '';
  const local = digits.slice(2);
  const split = local.length > 8 ? 5 : 4;
  return local.length > split
    ? `(${digits.slice(0, 2)}) ${local.slice(0, split)}-${local.slice(split)}`
    : `(${digits.slice(0, 2)}) ${local}`;
};

export const validateProfile = (profile: Profile, email: string, today = new Date()) => {
  const errors: FieldError[] = [];
  if (!profile.firstName.trim()) errors.push({ field: 'firstName', message: 'Informe seu nome.' });
  if (!profile.lastName.trim()) {
    errors.push({ field: 'lastName', message: 'Informe seu sobrenome.' });
  }
  if (!isValidEmail(email.trim())) {
    errors.push({ field: 'email', message: 'Informe um e-mail válido, como nome@exemplo.com.' });
  }
  if (profile.phone && !isValidPhone(profile.phone)) {
    errors.push({ field: 'phone', message: 'Use o DDD e o número, como (18) 99999-0000.' });
  }
  if (profile.birthDate) {
    const date = new Date(`${profile.birthDate}T00:00:00`);
    if (Number.isNaN(date.getTime()) || date > today || date.getFullYear() < 1900) {
      errors.push({ field: 'birthDate', message: 'Informe uma data de nascimento válida.' });
    }
  }
  return errors;
};

export const validatePasswordChange = (current: string, next: string, confirm: string) => {
  const errors: FieldError[] = [];
  if (!current) errors.push({ field: 'currentPassword', message: 'Informe a senha atual.' });
  if (next.length < MIN_PASSWORD_LENGTH) {
    errors.push({
      field: 'newPassword',
      message: `A nova senha precisa ter pelo menos ${MIN_PASSWORD_LENGTH} caracteres.`,
    });
  } else if (next === current) {
    errors.push({ field: 'newPassword', message: 'A nova senha deve ser diferente da atual.' });
  }
  if (confirm !== next) errors.push({ field: 'confirm', message: 'As senhas não coincidem.' });
  return errors;
};

/** Nome para saudação: o primeiro nome, ou a parte do e-mail antes do @. */
export const displayName = (user: User, profile: Profile | null) =>
  profile?.firstName.trim() || user.email.split('@')[0] || user.email;

/** Iniciais para o avatar (até duas letras). */
export const initials = (user: User, profile: Profile | null) => {
  const name = `${profile?.firstName ?? ''} ${profile?.lastName ?? ''}`.trim();
  const source = name || user.email.split('@')[0] || '?';
  const parts = source.split(/[\s._-]+/).filter(Boolean);
  const letters = parts.length > 1 ? parts[0]![0]! + parts.at(-1)![0]! : source.slice(0, 2);
  return letters.toUpperCase();
};
