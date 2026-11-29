import { useEffect, useState } from 'preact/hooks';
import { Icon } from '@/components/ui/Icon';
import type { IconName } from '@/components/ui/icons';
import { initials, type Profile, type User } from '@/domain/account/account';
import { currentQuery } from '@/lib/dom';
import { routes } from '@/lib/routes';
import { customerService } from '@/services';
import { AccountDetails } from './AccountDetails';
import { AddressTab } from './AddressTab';
import { OrdersTab } from './OrdersTab';
import { Overview } from './Overview';

const TABS: ReadonlyArray<readonly [key: string, label: string, icon: IconName]> = [
  ['painel', 'Painel', 'grid'],
  ['pedidos', 'Pedidos', 'bag'],
  ['enderecos', 'Endereços', 'pin'],
  ['detalhes', 'Detalhes da conta', 'user'],
];

interface Props {
  user: User;
  onUserChange: (user: User) => void;
  onLogout: () => void;
}

export function Dashboard({ user, onUserChange, onLogout }: Props) {
  /* A ilha só existe no navegador, então a aba pode ser lida direto da URL. */
  const requested = currentQuery().get('aba') ?? 'painel';
  const tab = TABS.some(([key]) => key === requested) ? requested : 'painel';

  /* O perfil fica aqui para o nome na lateral mudar assim que os detalhes forem salvos. */
  const [profile, setProfile] = useState<Profile | null>(null);
  useEffect(() => {
    void customerService.getProfile().then(setProfile);
  }, []);

  const fullName = `${profile?.firstName ?? ''} ${profile?.lastName ?? ''}`.trim();

  const content = () => {
    if (tab === 'pedidos') return <OrdersTab />;
    if (tab === 'enderecos') return <AddressTab />;
    if (tab === 'detalhes') {
      return (
        <AccountDetails
          user={user}
          profile={profile}
          onSaved={(nextUser, nextProfile) => {
            onUserChange(nextUser);
            setProfile(nextProfile);
          }}
        />
      );
    }
    return <Overview user={user} profile={profile} />;
  };

  return (
    <div class="account-dashboard">
      <aside class="account-side">
        <div class="account-user">
          <span class="account-user__avatar" aria-hidden="true">
            {initials(user, profile)}
          </span>
          <div class="account-user__text">
            <strong>{fullName || 'Minha conta'}</strong>
            <span>{user.email}</span>
          </div>
        </div>
        <nav aria-label="Minha conta">
          <ul class="account-nav">
            {TABS.map(([key, label, icon]) => (
              <li key={key}>
                <a href={routes.account(key)} aria-current={key === tab ? 'page' : undefined}>
                  <Icon name={icon} />
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <button type="button" class="account-logout" onClick={onLogout}>
          <Icon name="logout" />
          Sair da conta
        </button>
      </aside>
      <div class="account-main">{content()}</div>
    </div>
  );
}
