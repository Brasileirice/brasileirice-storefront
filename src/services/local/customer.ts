import type { CustomerService, SavedAddresses } from '../contracts';
import type { KeyValueStore } from '../storage';

const KEY = 'addresses';

export const createLocalCustomerService = (store: KeyValueStore): CustomerService => ({
  async getAddresses() {
    return store.get<SavedAddresses | null>(KEY, null);
  },
  async saveAddresses(addresses) {
    store.set(KEY, addresses);
  },
});
