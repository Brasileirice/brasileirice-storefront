import type { Profile } from '@/domain/account/account';
import type { CustomerService, SavedAddresses } from '../contracts';
import type { KeyValueStore } from '../storage';

const KEY = 'addresses';
const PROFILE_KEY = 'profile';

export const createLocalCustomerService = (store: KeyValueStore): CustomerService => ({
  async getAddresses() {
    return store.get<SavedAddresses | null>(KEY, null);
  },
  async saveAddresses(addresses) {
    store.set(KEY, addresses);
  },
  async getProfile() {
    return store.get<Profile | null>(PROFILE_KEY, null);
  },
  async saveProfile(profile) {
    store.set(PROFILE_KEY, profile);
  },
});
