import { useEffect, useState } from 'preact/hooks';
import { Icon } from '@/components/ui/Icon';
import { itemCountLabel, type Order } from '@/domain/order/order';
import { formatDate } from '@/lib/date';
import { formatMoney } from '@/lib/money';
import { routes } from '@/lib/routes';
import { orderService } from '@/services';
import { OrderStatus } from '@/components/ui/OrderStatus';
import { SectionHead } from './SectionHead';

export function OrdersTab() {
  const [orders, setOrders] = useState<Order[] | null>(null);
  useEffect(() => {
    void orderService.list().then(setOrders);
  }, []);

  return (
    <>
      <SectionHead title="Pedidos" text="Acompanhe o status e veja os detalhes das suas compras." />
      {!orders ? (
        <div class="account-skeleton" aria-busy="true" aria-label="Carregando pedidos" />
      ) : !orders.length ? (
        <div class="account-card account-empty">
          <p>Nenhum pedido foi feito ainda.</p>
          <a class="btn btn--solid" href={routes.shop()}>
            Ver a loja
          </a>
        </div>
      ) : (
        <table class="orders-table">
          <thead>
            <tr>
              <th scope="col">Pedido</th>
              <th scope="col">Data</th>
              <th scope="col">Status</th>
              <th scope="col">Total</th>
              <th scope="col">
                <span class="screen-reader-text">Ações</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {orders.map((order) => (
              <tr key={order.number}>
                <td data-label="Pedido">
                  <strong>#{order.number}</strong>
                </td>
                <td data-label="Data">{formatDate(order.createdAt)}</td>
                <td data-label="Status">
                  <OrderStatus status={order.status} />
                </td>
                <td data-label="Total">
                  <strong>{formatMoney(order.total)}</strong>
                  <span class="orders-table__count">{itemCountLabel(order)}</span>
                </td>
                <td>
                  <a class="account-link" href={routes.order(order.number)}>
                    Detalhes <Icon name="arrowRight" />
                    <span class="screen-reader-text"> do pedido #{order.number}</span>
                  </a>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </>
  );
}
