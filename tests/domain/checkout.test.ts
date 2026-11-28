import { describe, expect, it } from 'vitest';
import { addToLines, resolveCart } from '@/domain/cart/cart';
import { emptyAddress, validateCheckout } from '@/domain/checkout/form';
import { buildOrderDraft, buildOrderMessage } from '@/domain/order/order';
import { makeCheckoutForm, makeProduct } from '../fixtures';

describe('checkout', () => {
  it('aceita um formulário completo', () => {
    expect(validateCheckout(makeCheckoutForm(), true)).toEqual([]);
  });

  it('exige campos, entrega e termos', () => {
    const errors = validateCheckout(
      makeCheckoutForm({ billing: emptyAddress(), acceptedTerms: false }),
      false,
    );
    expect(errors.map((e) => e.field).filter(Boolean)).toContain('billing.firstName');
    expect(errors.some((e) => e.message.includes('forma de entrega'))).toBe(true);
    expect(errors.some((e) => e.message.includes('termos'))).toBe(true);
  });

  it('valida o endereço de entrega só quando for diferente', () => {
    const errors = validateCheckout(makeCheckoutForm({ shipToDifferentAddress: true }), true);
    expect(errors.map((e) => e.field)).toContain('shipping.address1');
    expect(errors.map((e) => e.field)).not.toContain('shipping.email');
  });

  it('monta o pedido e a mensagem do WhatsApp', () => {
    const product = makeProduct();
    const items = resolveCart(addToLines([], product, {}, 2)!, [product]);
    const shipping = { id: 'pac', name: 'PAC', cost: 23.17, days: 8 };
    const draft = buildOrderDraft(items, shipping, makeCheckoutForm({ notes: ' Portaria ' }));

    expect(draft.total).toBe(223.17);
    expect(draft.deliveryAddress).toBe('Rua das Flores, 10, Assis-SP, CEP 19800-150');

    const message = buildOrderMessage({
      ...draft,
      number: '123456',
      createdAt: '2026-01-01T12:00:00.000Z',
      status: 'Aguardando pagamento',
    });
    expect(message).toContain('pedido *#123456*');
    expect(message).toContain('• Top Teste × 2 — R$ 200,00');
    expect(message).toContain('Obs.: Portaria');
    expect(message).not.toContain('Telefone:');
  });
});
