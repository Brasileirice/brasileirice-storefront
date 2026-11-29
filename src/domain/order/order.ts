import { itemTitle, subtotal, type CartItem } from '@/domain/cart/cart';
import type { Address, CheckoutForm } from '@/domain/checkout/form';
import type { ShippingOption } from '@/domain/shipping/shipping';
import { formatMoney, roundMoney } from '@/lib/money';

export interface OrderItem {
  title: string;
  quantity: number;
  unitPrice: number;
  total: number;
}

export interface OrderDraft {
  items: OrderItem[];
  subtotal: number;
  shipping: ShippingOption;
  total: number;
  paymentMethod: string;
  customer: { name: string; email: string; phone: string };
  deliveryAddress: string;
  notes: string;
}

export interface Order extends OrderDraft {
  number: string;
  /** Data ISO 8601. */
  createdAt: string;
  status: string;
}

export type OrderTone = 'pending' | 'shipped' | 'done' | 'neutral';

/** Tom visual do status. A cor sempre acompanha o texto do status, nunca o substitui. */
export const orderTone = (status: string): OrderTone => {
  const value = status.toLowerCase();
  if (value.includes('aguardando')) return 'pending';
  if (value.includes('enviado') || value.includes('transporte')) return 'shipped';
  if (value.includes('entregue') || value.includes('concluído')) return 'done';
  return 'neutral';
};

/** Etapas mostradas na linha do tempo do pedido. */
export const ORDER_STEPS = ['Pedido recebido', 'Pagamento confirmado', 'Enviado', 'Entregue'];

/**
 * Índice da etapa em andamento (as anteriores estão concluídas); `ORDER_STEPS.length`
 * quando tudo terminou e `null` para status fora do fluxo, como "Cancelado".
 */
export const orderStep = (status: string): number | null => {
  const tone = orderTone(status);
  if (tone === 'pending') return 1;
  if (tone === 'shipped') return 3;
  if (tone === 'done') return ORDER_STEPS.length;
  return null;
};

/** Separa "Nome - Variação" (formato de `itemTitle`) para exibir em duas linhas. */
export const splitItemTitle = (title: string) => {
  const at = title.lastIndexOf(' - ');
  return at > 0
    ? { name: title.slice(0, at), variation: title.slice(at + 3) }
    : { name: title, variation: '' };
};

export const itemCount = (order: Pick<Order, 'items'>) =>
  order.items.reduce((total, item) => total + item.quantity, 0);

export const itemCountLabel = (order: Pick<Order, 'items'>) => {
  const count = itemCount(order);
  return `${count} ${count === 1 ? 'item' : 'itens'}`;
};

export const formatDeliveryAddress = (address: Address) =>
  [
    address.address1,
    address.address2,
    `${address.city}-${address.state}`,
    `CEP ${address.postcode}`,
  ]
    .map((part) => part.replace(/\s+/g, ' ').trim())
    .filter(Boolean)
    .join(', ');

export const buildOrderDraft = (
  items: CartItem[],
  shipping: ShippingOption,
  form: CheckoutForm,
): OrderDraft => {
  const itemsTotal = subtotal(items);
  const { billing } = form;
  return {
    items: items.map((item) => ({
      title: itemTitle(item),
      quantity: item.quantity,
      unitPrice: item.unitPrice,
      total: item.lineTotal,
    })),
    subtotal: itemsTotal,
    shipping,
    total: roundMoney(itemsTotal + shipping.cost),
    paymentMethod: form.paymentMethod,
    customer: {
      name: `${billing.firstName} ${billing.lastName}`.trim(),
      email: billing.email,
      phone: billing.phone,
    },
    deliveryAddress: formatDeliveryAddress(form.shipToDifferentAddress ? form.shipping : billing),
    notes: form.notes.trim(),
  };
};

/** Mensagem enviada ao WhatsApp da loja. */
export const buildOrderMessage = (order: Order) =>
  [
    `Olá, *Brasileirice*! Quero finalizar o pedido *#${order.number}*:`,
    '',
    ...order.items.map((i) => `• ${i.title} × ${i.quantity} — ${formatMoney(i.total)}`),
    '',
    `Subtotal: ${formatMoney(order.subtotal)}`,
    `Frete (${order.shipping.name}, ${order.shipping.days} dias úteis): ${formatMoney(order.shipping.cost)}`,
    `*Total: ${formatMoney(order.total)}*`,
    '',
    `Pagamento: ${order.paymentMethod}`,
    `Nome: ${order.customer.name}`,
    `E-mail: ${order.customer.email}`,
    order.customer.phone ? `Telefone: ${order.customer.phone}` : null,
    `Entrega: ${order.deliveryAddress}`,
    order.notes ? `Obs.: ${order.notes}` : null,
  ]
    .filter((line) => line !== null)
    .join('\n');
