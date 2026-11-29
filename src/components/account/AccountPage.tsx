import { useEffect, useState } from 'preact/hooks';
import { Notice } from '@/components/ui/Notice';
import type { User } from '@/domain/account/account';
import { routes } from '@/lib/routes';
import { authService } from '@/services';
import { AuthForms } from './AuthForms';
import { Dashboard } from './Dashboard';

export function AccountPage() {
  /* `undefined` enquanto a sessão é verificada. */
  const [user, setUser] = useState<User | null | undefined>(undefined);
  useEffect(() => {
    void authService.currentUser().then(setUser);
  }, []);

  if (user === undefined) return <Notice>Carregando…</Notice>;
  if (!user) return <AuthForms onEnter={setUser} />;

  return (
    <Dashboard
      user={user}
      onUserChange={setUser}
      onLogout={async () => {
        await authService.logout();
        location.href = routes.account();
      }}
    />
  );
}
