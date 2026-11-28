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
