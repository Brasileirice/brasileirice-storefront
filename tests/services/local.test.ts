import { describe, expect, it } from 'vitest';
import type { OrderDraft } from '@/domain/order/order';
import { createLocalOrderService } from '@/services/local/orders';
import { createLocalReviewService } from '@/services/local/reviews';
import { createMemoryStore, createStore } from '@/services/storage';

const draft: OrderDraft = {
  items: [],
  subtotal: 0,
  shipping: { id: 'pac', name: 'PAC', cost: 0, days: 1 },
  total: 0,
  paymentMethod: 'Pix',
  customer: { name: 'Maria', email: 'maria@example.com', phone: '' },
  deliveryAddress: '',
  notes: '',
};

describe('serviços locais', () => {
  it('registra pedidos do mais recente para o mais antigo', async () => {
    let time = Date.UTC(2026, 0, 1);
    const orders = createLocalOrderService(createMemoryStore(), () => new Date((time += 1000)));
    const first = await orders.create(draft);
    const second = await orders.create(draft);

    expect((await orders.list()).map((o) => o.number)).toEqual([second.number, first.number]);
    expect(await orders.find(first.number)).toEqual(first);
    expect(await orders.find('nada')).toBeNull();
  });

  it('guarda a avaliação sem o e-mail', async () => {
    const reviews = createLocalReviewService(createMemoryStore());
    const [saved] = await reviews.add('top', {
      rating: 5,
      author: 'Ana',
      text: 'Ótimo',
      email: 'ana@example.com',
    });
    expect(saved).not.toHaveProperty('email');
    expect(await reviews.list('top')).toHaveLength(1);
  });

  it('continua funcionando sem armazenamento disponível', () => {
    const broken = createStore(() => {
      throw new Error('bloqueado');
    });
    expect(broken.get('x', 'padrão')).toBe('padrão');
    expect(() => broken.set('x', 1)).not.toThrow();
  });
});
