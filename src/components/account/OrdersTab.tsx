import { useEffect, useState } from 'preact/hooks';
import { Notice } from '@/components/ui/Notice';
import type { Order } from '@/domain/order/order';
import { formatDate } from '@/lib/date';
import { formatMoney } from '@/lib/money';
import { routes } from '@/lib/routes';
import { orderService } from '@/services';

export function OrdersTab() {
  const [orders, setOrders] = useState<Order[] | null>(null);
  useEffect(() => {
    void orderService.list().then(setOrders);
  }, []);

  if (!orders) return <Notice>Carregando…</Notice>;
  if (!orders.length) {
    return (
      <Notice>
        Nenhum pedido foi feito ainda. <a href={routes.shop()}>Navegar pelos produtos</a>
      </Notice>
    );
  }

  return (
    <table class="orders-table">
      <thead>
        <tr>
          <th>Pedido</th>
          <th>Data</th>
          <th>Status</th>
          <th>Total</th>
          <th>
            <span class="screen-reader-text">Ações</span>
          </th>
        </tr>
      </thead>
      <tbody>
        {orders.map((order) => (
          <tr key={order.number}>
            <td>#{order.number}</td>
            <td>{formatDate(order.createdAt)}</td>
            <td>{order.status}</td>
            <td>
              {formatMoney(order.total)} para{' '}
              {order.items.reduce((total, item) => total + item.quantity, 0)} item(s)
            </td>
            <td>
              <a class="btn" style="padding:10px 14px" href={routes.order(order.number)}>
                Visualizar
              </a>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
