import { useEffect, useState } from 'preact/hooks';
import { Icon } from '@/components/ui/Icon';
import { displayName, type Profile, type User } from '@/domain/account/account';
import { isAddressFilled } from '@/domain/checkout/form';
import { itemCountLabel, orderTone, type Order } from '@/domain/order/order';
import { STORE } from '@/config/store';
import { formatDate, formatMonthYear } from '@/lib/date';
import { formatMoney } from '@/lib/money';
import { routes } from '@/lib/routes';
import { whatsappUrl } from '@/lib/whatsapp';
import { customerService, orderService } from '@/services';
import type { SavedAddresses } from '@/services/contracts';
import { OrderStatus } from '@/components/ui/OrderStatus';
import { SectionHead } from './SectionHead';

interface Props {
  user: User;
  profile: Profile | null;
}

export function Overview({ user, profile }: Props) {
  const [orders, setOrders] = useState<Order[] | null>(null);
  const [addresses, setAddresses] = useState<SavedAddresses | null | undefined>(undefined);
  useEffect(() => {
    void orderService.list().then(setOrders);
    void customerService.getAddresses().then(setAddresses);
  }, []);

  if (!orders || addresses === undefined) {
    return <div class="account-skeleton" aria-busy="true" aria-label="Carregando painel" />;
  }

  const [latest] = orders;
  const inProgress = orders.filter((order) => orderTone(order.status) !== 'done').length;
  const delivery = isAddressFilled(addresses?.shipping)
    ? addresses.shipping
    : isAddressFilled(addresses?.billing)
      ? addresses.billing
      : null;

  return (
    <>
      <SectionHead
        title={`Olá, ${displayName(user, profile)}`}
        text={`Cliente Brasileirice desde ${formatMonthYear(user.since)}.`}
      />

      <div class="account-stats">
        <a class="stat-card" href={routes.account('pedidos')}>
          <span class="stat-card__label">Pedidos</span>
          <strong class="stat-card__value">{orders.length}</strong>
          <span class="stat-card__hint">
            {latest ? `Último em ${formatDate(latest.createdAt)}` : 'Nenhum pedido ainda'}
          </span>
        </a>
        <a class="stat-card" href={routes.account('pedidos')}>
          <span class="stat-card__label">Em andamento</span>
          <strong class="stat-card__value">{inProgress}</strong>
          <span class="stat-card__hint">
            {inProgress ? 'Aguardando pagamento ou entrega' : 'Tudo entregue'}
          </span>
        </a>
      </div>

      <section class="account-card" aria-labelledby="latest-order-title">
        <header class="account-card__head">
          <h3 id="latest-order-title">Último pedido</h3>
          {latest && (
            <a class="account-link" href={routes.account('pedidos')}>
              Ver todos <Icon name="arrowRight" />
            </a>
          )}
        </header>
        {latest ? (
          <div class="latest-order">
            <div class="latest-order__meta">
              <strong>Pedido #{latest.number}</strong>
              <span>
                {formatDate(latest.createdAt)} · {itemCountLabel(latest)}
              </span>
              <OrderStatus status={latest.status} />
            </div>
            <ul class="latest-order__items">
              {latest.items.map((item) => (
                <li key={item.title}>
                  {item.title}
                  {item.quantity > 1 && <span> × {item.quantity}</span>}
                </li>
              ))}
            </ul>
            <div class="latest-order__total">
              <span>Total</span>
              <strong>{formatMoney(latest.total)}</strong>
              <a class="btn" href={routes.order(latest.number)}>
                Ver detalhes
              </a>
            </div>
          </div>
        ) : (
          <div class="account-empty">
            <p>Você ainda não fez nenhum pedido. Que tal começar pelas novidades?</p>
            <a class="btn btn--solid" href={routes.shop()}>
              Ver a loja
            </a>
          </div>
        )}
      </section>

      <div class="account-pair">
        <section class="account-card" aria-labelledby="delivery-title">
          <header class="account-card__head">
            <h3 id="delivery-title">
              <Icon name="pin" /> Endereço de entrega
            </h3>
            <a class="account-link" href={routes.account('enderecos')}>
              {delivery ? 'Editar' : 'Adicionar'}
            </a>
          </header>
          {delivery ? (
            <address class="address-lines">
              <strong>
                {delivery.firstName} {delivery.lastName}
              </strong>
              <span>
                {delivery.address1}
                {delivery.address2 && `, ${delivery.address2}`}
              </span>
              <span>
                {delivery.city} - {delivery.state} · CEP {delivery.postcode}
              </span>
            </address>
          ) : (
            <p class="account-muted">Cadastre um endereço para agilizar suas próximas compras.</p>
          )}
        </section>

        <section class="account-card account-card--sand" aria-labelledby="help-title">
          <header class="account-card__head">
            <h3 id="help-title">Precisa de ajuda?</h3>
          </header>
          <p class="account-muted">
            Trocas, prazos ou dúvidas sobre tamanho: nosso atendimento responde pelo WhatsApp.
          </p>
          <a
            class="btn"
            href={whatsappUrl(STORE.whatsapp.number, 'Olá! Preciso de ajuda com minha conta.')}
            target="_blank"
            rel="noopener"
          >
            Falar no WhatsApp
          </a>
        </section>
      </div>
    </>
  );
}
