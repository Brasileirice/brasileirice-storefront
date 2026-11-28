import { describe, expect, it } from 'vitest';
import { SHIPPING_RULES } from '@/config/shipping';
import { formatCep, quoteShipping, selectShipping } from '@/domain/shipping/shipping';

describe('frete', () => {
  it('formata o CEP', () => {
    expect(formatCep('19800150')).toBe('19800-150');
    expect(formatCep('198a')).toBe('198');
  });

  it('não cota CEP incompleto', () => {
    expect(quoteShipping('1980', 1, SHIPPING_RULES)).toEqual([]);
  });

  it('usa o valor-base em São Paulo', () => {
    const [pac] = quoteShipping('19800-150', 1, SHIPPING_RULES);
    expect(pac).toEqual({ id: 'pac', name: 'PAC', cost: 23.17, days: 8 });
  });

  it('aplica região e acréscimo por peça', () => {
    const [pac] = quoteShipping('69900000', 3, SHIPPING_RULES);
    expect(pac?.cost).toBe(51.3);
    expect(pac?.days).toBe(13);
  });

  it('volta à primeira opção quando a preferida não existe', () => {
    const options = quoteShipping('19800150', 1, SHIPPING_RULES);
    expect(selectShipping(options, 'sedex')?.id).toBe('sedex');
    expect(selectShipping(options, 'x')?.id).toBe('pac');
    expect(selectShipping([], 'pac')).toBeNull();
  });
});
