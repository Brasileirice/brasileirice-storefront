import { roundMoney } from '@/lib/money';

export interface ShippingMethod {
  id: string;
  name: string;
  basePrice: number;
  baseDays: number;
}

/** Faixa de CEP, pelos 5 primeiros dígitos. */
export interface ShippingRegion {
  from: number;
  to: number;
  multiplier: number;
  extraDays: number;
}

export interface ShippingRules {
  methods: ShippingMethod[];
  regions: ShippingRegion[];
  /** Usada quando o CEP não cai em nenhuma faixa. */
  fallback: Pick<ShippingRegion, 'multiplier' | 'extraDays'>;
  /** Acréscimo por peça além da primeira. */
  extraItemFee: number;
}

export interface ShippingOption {
  id: string;
  name: string;
  days: number;
  cost: number;
}

export const cleanCep = (value: string) => value.replace(/\D/g, '').slice(0, 8);

export const isValidCep = (value: string) => cleanCep(value).length === 8;

export const formatCep = (value: string) => {
  const digits = cleanCep(value);
  return digits.length > 5 ? `${digits.slice(0, 5)}-${digits.slice(5)}` : digits;
};

export const quoteShipping = (
  cep: string,
  itemCount: number,
  rules: ShippingRules,
): ShippingOption[] => {
  if (!isValidCep(cep)) return [];
  const prefix = Number(cleanCep(cep).slice(0, 5));
  const region = rules.regions.find((r) => prefix >= r.from && prefix <= r.to) ?? rules.fallback;
  const extraItems = Math.max(0, itemCount - 1) * rules.extraItemFee;
  return rules.methods.map((method) => ({
    id: method.id,
    name: method.name,
    days: method.baseDays + region.extraDays,
    cost: roundMoney(method.basePrice * region.multiplier + extraItems),
  }));
};

/** A opção preferida do cliente ou, na falta dela, a primeira. */
export const selectShipping = (
  options: ShippingOption[],
  preferredId: string,
): ShippingOption | null =>
  options.find((option) => option.id === preferredId) ?? options[0] ?? null;
