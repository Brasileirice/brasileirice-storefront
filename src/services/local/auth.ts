import type { User } from '@/domain/account/account';
import type { AuthService } from '../contracts';
import type { KeyValueStore } from '../storage';

const KEY = 'user';

/**
 * DEMONSTRAÇÃO — não há autenticação de verdade: qualquer senha é aceita e nada é enviado
 * a um servidor. Substitua por uma implementação ligada ao back-end antes de produção.
 */
export const createDemoAuthService = (store: KeyValueStore): AuthService => {
  const enter = (email: string): User => {
    const user = { email, since: new Date().toISOString() };
    store.set(KEY, user);
    return user;
  };
  return {
    async currentUser() {
      return store.get<User | null>(KEY, null);
    },
    async login(identifier) {
      return enter(identifier);
    },
    async register(email) {
      return enter(email);
    },
    async logout() {
      store.remove(KEY);
    },
    async updateEmail(email) {
      const current = store.get<User | null>(KEY, null);
      const user = { email, since: current?.since ?? new Date().toISOString() };
      store.set(KEY, user);
      return user;
    },
    /* Demonstração: não há senha guardada para conferir, então a troca sempre "funciona". */
    async changePassword() {},
  };
};
