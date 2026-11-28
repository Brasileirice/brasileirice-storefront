import { Icon } from '@/components/ui/Icon';
import { STORE } from '@/config/store';
import { buildOrderMessage, type Order } from '@/domain/order/order';
import { formatDate } from '@/lib/date';
import { formatMoney } from '@/lib/money';
import { routes } from '@/lib/routes';
import { whatsappUrl } from '@/lib/whatsapp';

export function OrderConfirmation({ order }: { order: Order }) {
  const sendUrl = whatsappUrl(STORE.whatsapp.number, buildOrderMessage(order));
  const overview: Array<[string, string]> = [
    ['Número do pedido:', `#${order.number}`],
    ['Data:', formatDate(order.createdAt)],
    ['E-mail:', order.customer.email],
    ['Total:', formatMoney(order.total)],
    ['Método de pagamento:', order.paymentMethod],
  ];

  return (
    <>
      <div class="order-done">
        <div class="check">
          <Icon name="check" />
        </div>
        <h2>Obrigado. Seu pedido foi recebido.</h2>
        <p>
          Enviamos o resumo para o nosso WhatsApp. Se a conversa não abriu,{' '}
          <a href={sendUrl} target="_blank" rel="noopener">
            <strong>clique aqui para enviar</strong>
          </a>
          .
        </p>
        <ul class="order-overview">
          {overview.map(([label, value]) => (
            <li key={label}>
              {label}
              <strong>{value}</strong>
            </li>
          ))}
        </ul>
      </div>
      <div class="panel" style="max-width:720px;margin:0 auto">
        <h2>Detalhes do pedido</h2>
        <table class="review-table">
          <tbody>
            {order.items.map((item) => (
              <tr key={item.title}>
                <td>
                  {item.title} <strong class="product-quantity">× {item.quantity}</strong>
                </td>
                <td>{formatMoney(item.total)}</td>
              </tr>
            ))}
            <tr>
              <th>Subtotal</th>
              <td>{formatMoney(order.subtotal)}</td>
            </tr>
            <tr>
              <th>Envio</th>
              <td>
                {formatMoney(order.shipping.cost)} via {order.shipping.name}
              </td>
            </tr>
            <tr>
              <th>Total</th>
              <td>
                <strong>{formatMoney(order.total)}</strong>
              </td>
            </tr>
          </tbody>
        </table>
        <p style="margin-top:20px">
          <a class="btn" href={routes.shop()}>
            Continuar comprando
          </a>
        </p>
      </div>
    </>
  );
}
