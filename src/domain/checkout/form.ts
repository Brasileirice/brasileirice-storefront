import type { CepAddress } from '@/domain/address/address';
import { isValidCep } from '@/domain/shipping/shipping';
import { isValidEmail } from '@/lib/validation';

export const ADDRESS_KEYS = [
  'firstName',
  'lastName',
  'country',
  'postcode',
  'address1',
  'address2',
  'city',
  'state',
  'phone',
  'email',
] as const;

export type AddressKey = (typeof ADDRESS_KEYS)[number];
export type Address = Record<AddressKey, string>;
export type AddressKind = 'billing' | 'shipping';

export const emptyAddress = (): Address => ({
  firstName: '',
  lastName: '',
  country: 'BR',
  postcode: '',
  address1: '',
  address2: '',
  city: '',
  state: 'SP',
  phone: '',
  email: '',
});

export interface CheckoutForm {
  billing: Address;
  shipping: Address;
  shipToDifferentAddress: boolean;
  notes: string;
  paymentMethod: string;
  acceptedTerms: boolean;
}

export interface FormError {
  /** Campo a destacar, no formato `billing.city`. */
  field?: `${AddressKind}.${AddressKey}`;
  /** Nome do campo, exibido em destaque antes da mensagem. */
  subject?: string;
  message: string;
}

const REQUIRED: ReadonlyArray<readonly [AddressKey, string]> = [
  ['firstName', 'Nome'],
  ['lastName', 'Sobrenome'],
  ['postcode', 'CEP'],
  ['address1', 'Endereço'],
  ['city', 'Cidade'],
  ['state', 'Estado'],
  ['email', 'Endereço de e-mail'],
];

/** Completa rua, cidade e estado a partir da consulta de CEP, sem apagar o que já foi digitado. */
export const applyCep = (current: Address, found: CepAddress): Address => ({
  ...current,
  address1:
    current.address1 ||
    [found.street, found.district].filter(Boolean).join(', ') + (found.street ? ', ' : ''),
  city: found.city,
  state: found.state,
});

/** Endereço com o mínimo para entrega preenchido. */
export const isAddressFilled = (address: Address | null | undefined): address is Address =>
  !!address && !!address.firstName.trim() && !!address.address1.trim() && !!address.city.trim();

/** Valida um endereço isolado (edição em "Minha conta"). */
export const validateAddress = (kind: AddressKind, address: Address): FormError[] => {
  const errors: FormError[] = [];
  for (const [key, label] of REQUIRED) {
    if (kind === 'shipping' && key === 'email') continue;
    if (!address[key].trim()) {
      errors.push({ field: `${kind}.${key}`, subject: label, message: 'é um campo obrigatório.' });
    }
  }
  if (address.postcode && !isValidCep(address.postcode)) {
    errors.push({ field: `${kind}.postcode`, subject: 'CEP', message: 'não é um CEP válido.' });
  }
  if (kind === 'billing' && address.email && !isValidEmail(address.email)) {
    errors.push({
      field: 'billing.email',
      subject: 'Endereço de e-mail',
      message: 'não é válido.',
    });
  }
  return errors;
};

export const validateCheckout = (form: CheckoutForm, hasShipping: boolean): FormError[] => {
  const errors: FormError[] = [];
  const requireFields = (kind: AddressKind) => {
    for (const [key, label] of REQUIRED) {
      /* Só o endereço de cobrança pede e-mail. */
      if (kind === 'shipping' && key === 'email') continue;
      if (!form[kind][key].trim()) {
        errors.push({
          field: `${kind}.${key}`,
          subject: label,
          message: 'é um campo obrigatório.',
        });
      }
    }
  };

  requireFields('billing');
  if (form.shipToDifferentAddress) requireFields('shipping');

  const { email, postcode } = form.billing;
  if (email && !isValidEmail(email)) {
    errors.push({
      field: 'billing.email',
      subject: 'Endereço de e-mail',
      message: 'não é válido.',
    });
  }
  if (!isValidCep(postcode)) errors.push({ subject: 'CEP', message: 'não é um CEP válido.' });
  if (!hasShipping) {
    errors.push({ message: 'Selecione uma forma de entrega (calcule o frete pelo CEP).' });
  }
  if (!form.acceptedTerms) {
    errors.push({
      message: 'Leia e aceite os termos e condições para prosseguir com seu pedido.',
    });
  }
  return errors;
};
