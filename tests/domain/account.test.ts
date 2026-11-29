import { describe, expect, it } from 'vitest';
import {
  emptyProfile,
  formatPhone,
  initials,
  validatePasswordChange,
  validateProfile,
} from '@/domain/account/account';
import { emptyAddress, validateAddress } from '@/domain/checkout/form';
import { itemCountLabel, orderStep, orderTone, splitItemTitle } from '@/domain/order/order';

const user = { email: 'maria.silva@example.com', since: '2026-01-01T00:00:00.000Z' };
const profile = { ...emptyProfile(), firstName: 'Maria', lastName: 'Silva' };

describe('conta', () => {
  it('aceita um perfil completo e exige nome, sobrenome e e-mail válido', () => {
    expect(validateProfile(profile, user.email)).toEqual([]);
    const fields = validateProfile(emptyProfile(), 'sem-arroba').map((e) => e.field);
    expect(fields).toEqual(['firstName', 'lastName', 'email']);
  });

  it('valida telefone e data de nascimento só quando preenchidos', () => {
    const today = new Date('2026-11-29T12:00:00');
    const bad = { ...profile, phone: '1234', birthDate: '2030-01-01' };
    expect(validateProfile(bad, user.email, today).map((e) => e.field)).toEqual([
      'phone',
      'birthDate',
    ]);
    const good = { ...profile, phone: '(18) 99999-0000', birthDate: '1995-01-15' };
    expect(validateProfile(good, user.email, today)).toEqual([]);
  });

  it('formata o telefone enquanto digita', () => {
    expect(formatPhone('18')).toBe('(18');
    expect(formatPhone('1899999')).toBe('(18) 9999-9');
    expect(formatPhone('1833242484')).toBe('(18) 3324-2484');
    expect(formatPhone('18999990000')).toBe('(18) 99999-0000');
  });

  it('confere a troca de senha', () => {
    expect(validatePasswordChange('antiga123', 'nova-senha', 'nova-senha')).toEqual([]);
    expect(validatePasswordChange('', 'curta', 'outra').map((e) => e.field)).toEqual([
      'currentPassword',
      'newPassword',
      'confirm',
    ]);
    expect(validatePasswordChange('igual123', 'igual123', 'igual123')[0]?.field).toBe(
      'newPassword',
    );
  });

  it('monta as iniciais do avatar', () => {
    expect(initials(user, profile)).toBe('MS');
    expect(initials(user, null)).toBe('MS');
  });

  it('valida um endereço isolado', () => {
    const fields = validateAddress('shipping', emptyAddress()).map((e) => e.field);
    expect(fields).toContain('shipping.address1');
    expect(fields).not.toContain('shipping.email');
    const bad = { ...emptyAddress(), postcode: '123' };
    expect(validateAddress('billing', bad).some((e) => e.subject === 'CEP')).toBe(true);
  });

  it('classifica o status do pedido e conta os itens', () => {
    expect(orderTone('Aguardando pagamento')).toBe('pending');
    expect(orderTone('Enviado')).toBe('shipped');
    expect(orderTone('Entregue')).toBe('done');
    expect(orderTone('Cancelado')).toBe('neutral');
    const order = { items: [{ title: 'a', quantity: 2, unitPrice: 1, total: 2 }] };
    expect(itemCountLabel(order)).toBe('2 itens');
  });

  it('posiciona o pedido na linha do tempo e separa nome e variação', () => {
    expect(orderStep('Aguardando pagamento')).toBe(1);
    expect(orderStep('Enviado')).toBe(3);
    expect(orderStep('Entregue')).toBe(4);
    expect(orderStep('Cancelado')).toBeNull();
    expect(splitItemTitle('Top Anitta - Azul, P')).toEqual({
      name: 'Top Anitta',
      variation: 'Azul, P',
    });
    expect(splitItemTitle('Saída de Praia')).toEqual({ name: 'Saída de Praia', variation: '' });
  });
});
