import type { Order } from '@/domain/order/order';
import type { OrderService } from '../contracts';
import type { KeyValueStore } from '../storage';

const KEY = 'orders';

/** Pedidos guardados só no navegador do cliente; o pagamento é combinado pelo WhatsApp. */
export const createLocalOrderService = (
  store: KeyValueStore,
  now: () => Date = () => new Date(),
): OrderService => {
  const all = () => store.get<Order[]>(KEY, []);
  return {
    async create(draft) {
      const date = now();
      const order: Order = {
        ...draft,
        number: String(date.getTime()).slice(-6),
        createdAt: date.toISOString(),
        status: 'Aguardando pagamento',
      };
      store.set(KEY, [order, ...all()]);
      return order;
    },
    async list() {
      return all();
    },
    async find(number) {
      return all().find((order) => order.number === number) ?? null;
    },
  };
};
