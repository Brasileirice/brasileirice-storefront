import { Icon } from '@/components/ui/Icon';
import { OrderStatus } from '@/components/ui/OrderStatus';
import { STORE } from '@/config/store';
import {
  buildOrderMessage,
  itemCountLabel,
  ORDER_STEPS,
  orderStep,
  orderTone,
  splitItemTitle,
  type Order,
} from '@/domain/order/order';
import { formatDate } from '@/lib/date';
import { formatMoney } from '@/lib/money';
import { routes } from '@/lib/routes';
import { whatsappUrl } from '@/lib/whatsapp';

interface Props {
  order: Order;
  /** Verdadeiro na visita logo após finalizar a compra. */
  justPlaced: boolean;
}

/** Linha do tempo: etapas concluídas, a atual e as próximas. */
function OrderSteps({ status }: { status: string }) {
  const current = orderStep(status);
  if (current === null) return null;
  return (
    <ol class="order-steps" aria-label="Andamento do pedido">
      {ORDER_STEPS.map((label, index) => {
        const state = index < current ? 'done' : index === current ? 'current' : 'next';
        return (
          <li
            key={label}
            class={`order-steps__item is-${state}`}
            aria-current={state === 'current' ? 'step' : undefined}
          >
            <span class="order-steps__dot" aria-hidden="true">
              {state === 'done' && <Icon name="check" />}
            </span>
            <span class="order-steps__label">
              {label}
              <span class="screen-reader-text">
                {state === 'done' ? ' (concluído)' : state === 'current' ? ' (em andamento)' : ''}
              </span>
            </span>
          </li>
        );
      })}
    </ol>
  );
}

export function OrderDetails({ order, justPlaced }: Props) {
  const sendUrl = whatsappUrl(STORE.whatsapp.number, buildOrderMessage(order));
  const helpUrl = whatsappUrl(
    STORE.whatsapp.number,
    `Olá! Preciso de ajuda com o pedido #${order.number}.`,
  );
  const pending = orderTone(order.status) === 'pending';

  return (
    <div class="order-page">
      {justPlaced && (
        <section class="order-placed" aria-labelledby="order-placed-title">
          <span class="order-placed__icon" aria-hidden="true">
            <Icon name="check" />
          </span>
          <div class="order-placed__text">
            <h2 id="order-placed-title">Obrigado pela sua compra!</h2>
            <p>
              Para concluir, envie o pedido pelo WhatsApp: lá combinamos o pagamento e confirmamos a
              entrega. Se a conversa não abriu sozinha, use o botão.
            </p>
          </div>
          <a class="btn btn--solid" href={sendUrl} target="_blank" rel="noopener">
            Enviar pelo WhatsApp
          </a>
        </section>
      )}

      <header class="order-head">
        <div>
          <span class="order-head__eyebrow">Pedido</span>
          <h2>#{order.number}</h2>
          <p>
            Feito em {formatDate(order.createdAt)} · {itemCountLabel(order)}
          </p>
        </div>
        <OrderStatus status={order.status} />
      </header>

      <OrderSteps status={order.status} />

      {pending && !justPlaced && (
        <p class="order-hint">
          Ainda não enviou o pedido pelo WhatsApp?{' '}
          <a href={sendUrl} target="_blank" rel="noopener">
            Enviar agora
          </a>{' '}
          para combinar o pagamento.
        </p>
      )}

      <div class="order-layout">
        <section class="account-card" aria-labelledby="order-items-title">
          <header class="account-card__head">
            <h3 id="order-items-title">
              <Icon name="bag" /> Itens
            </h3>
          </header>
          <ul class="order-items">
            {order.items.map((item) => {
              const { name, variation } = splitItemTitle(item.title);
              return (
                <li key={item.title} class="order-items__row">
                  <div>
                    <strong>{name}</strong>
                    <span>
                      {variation && `${variation} · `}
                      {item.quantity} × {formatMoney(item.unitPrice)}
                    </span>
                  </div>
                  <span class="order-items__total">{formatMoney(item.total)}</span>
                </li>
              );
            })}
          </ul>
          <dl class="order-totals">
            <div>
              <dt>Subtotal</dt>
              <dd>{formatMoney(order.subtotal)}</dd>
            </div>
            <div>
              <dt>Frete ({order.shipping.name})</dt>
              <dd>{formatMoney(order.shipping.cost)}</dd>
            </div>
            <div class="order-totals__total">
              <dt>Total</dt>
              <dd>{formatMoney(order.total)}</dd>
            </div>
          </dl>
        </section>

        <div class="order-side">
          <section class="account-card" aria-labelledby="order-delivery-title">
            <header class="account-card__head">
              <h3 id="order-delivery-title">
                <Icon name="pin" /> Entrega
              </h3>
            </header>
            <address class="address-lines">
              <strong>{order.customer.name}</strong>
              <span>{order.deliveryAddress}</span>
              <span class="order-side__meta">
                {order.shipping.name} · até {order.shipping.days} dias úteis após o envio
              </span>
            </address>
          </section>

          <section class="account-card" aria-labelledby="order-payment-title">
            <header class="account-card__head">
              <h3 id="order-payment-title">
                <Icon name="shield" /> Pagamento
              </h3>
            </header>
            <p class="order-side__value">{order.paymentMethod}</p>
            <p class="order-side__meta">Combinado pelo WhatsApp depois do pedido.</p>
          </section>

          <section class="account-card" aria-labelledby="order-contact-title">
            <header class="account-card__head">
              <h3 id="order-contact-title">
                <Icon name="user" /> Contato
              </h3>
            </header>
            <p class="address-lines">
              <span>{order.customer.email}</span>
              {order.customer.phone && <span>{order.customer.phone}</span>}
            </p>
          </section>

          {order.notes && (
            <section class="account-card account-card--sand" aria-labelledby="order-notes-title">
              <header class="account-card__head">
                <h3 id="order-notes-title">Observações</h3>
              </header>
              <p class="account-muted">{order.notes}</p>
            </section>
          )}
        </div>
      </div>

      <div class="order-actions">
        <a class="account-link" href={helpUrl} target="_blank" rel="noopener">
          Precisa de ajuda com este pedido? <Icon name="arrowRight" />
        </a>
        <a class="btn" href={routes.shop()}>
          Continuar comprando
        </a>
      </div>
    </div>
  );
}
