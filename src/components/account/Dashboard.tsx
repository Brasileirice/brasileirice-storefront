import type { User } from '@/domain/account/account';
import { currentQuery } from '@/lib/dom';
import { formatDate } from '@/lib/date';
import { routes } from '@/lib/routes';
import { AddressTab } from './AddressTab';
import { OrdersTab } from './OrdersTab';

const TABS = [
  ['painel', 'Painel'],
  ['pedidos', 'Pedidos'],
  ['enderecos', 'Endereços'],
  ['detalhes', 'Detalhes da conta'],
] as const;

export function Dashboard({ user, onLogout }: { user: User; onLogout: () => void }) {
  /* A ilha só existe no navegador, então a aba pode ser lida direto da URL. */
  const tab = currentQuery().get('aba') ?? 'painel';

  const content = () => {
    if (tab === 'pedidos') return <OrdersTab />;
    if (tab === 'enderecos') return <AddressTab />;
    if (tab === 'detalhes') {
      return (
        <>
          <p>
            <strong>E-mail:</strong> {user.email}
          </p>
          <p>
            <strong>Cliente desde:</strong> {formatDate(user.since)}
          </p>
        </>
      );
    }
    return (
      <>
        <p>
          Olá <strong>{user.email}</strong> (não é <strong>{user.email}</strong>?{' '}
          <button type="button" class="link-btn" onClick={onLogout}>
            Sair
          </button>
          )
        </p>
        <p>
          A partir do painel de controle de sua conta, você pode ver suas{' '}
          <a href={routes.account('pedidos')}>compras recentes</a>, gerenciar seus{' '}
          <a href={routes.account('enderecos')}>endereços de entrega e faturamento</a>, e{' '}
          <a href={routes.account('detalhes')}>editar sua senha e detalhes da conta</a>.
        </p>
      </>
    );
  };

  return (
    <div class="account-dashboard">
      <nav aria-label="Minha conta">
        <ul class="account-nav">
          {TABS.map(([key, label]) => (
            <li key={key} class={key === tab ? 'is-active' : ''}>
              <a href={routes.account(key)}>{label}</a>
            </li>
          ))}
          <li>
            <button type="button" onClick={onLogout}>
              Sair
            </button>
          </li>
        </ul>
      </nav>
      <div>{content()}</div>
    </div>
  );
}
