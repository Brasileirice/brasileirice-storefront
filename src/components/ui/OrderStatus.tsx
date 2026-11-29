import { orderTone } from '@/domain/order/order';

/** Selo de status. A cor reforça o texto, que continua sempre visível. */
export function OrderStatus({ status }: { status: string }) {
  return <span class={`order-status order-status--${orderTone(status)}`}>{status}</span>;
}
