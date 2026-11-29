/**
 * Contratos entre o front-end e a futura API.
 *
 * Tudo é assíncrono de propósito: trocar uma implementação local por uma que
 * chama o back-end não exige mudanças em componentes nem em stores.
 */
import type { Profile, User } from '@/domain/account/account';
import type { CepAddress } from '@/domain/address/address';
import type { Catalog } from '@/domain/catalog/types';
import type { Address } from '@/domain/checkout/form';
import type { Order, OrderDraft } from '@/domain/order/order';
import type { NewReview, Review } from '@/domain/review/review';
import type { ShippingOption } from '@/domain/shipping/shipping';

export interface CatalogService {
  getCatalog(): Promise<Catalog>;
}

export interface ShippingService {
  quote(cep: string, itemCount: number): Promise<ShippingOption[]>;
}

export interface AddressService {
  /** `null` quando o CEP não existe ou a consulta falha. */
  lookup(cep: string): Promise<CepAddress | null>;
}

export interface OrderService {
  create(draft: OrderDraft): Promise<Order>;
  /** Do mais recente para o mais antigo. */
  list(): Promise<Order[]>;
  find(number: string): Promise<Order | null>;
}

export interface AuthService {
  currentUser(): Promise<User | null>;
  login(identifier: string, password: string): Promise<User>;
  register(email: string): Promise<User>;
  logout(): Promise<void>;
  /** Troca o e-mail de acesso. A API deve confirmar o novo endereço antes de aplicar. */
  updateEmail(email: string): Promise<User>;
  /** Rejeita com `Error` (mensagem para o cliente) se a senha atual não conferir. */
  changePassword(current: string, next: string): Promise<void>;
}

export interface SavedAddresses {
  billing: Address;
  shipping: Address;
}

export interface CustomerService {
  getAddresses(): Promise<SavedAddresses | null>;
  saveAddresses(addresses: SavedAddresses): Promise<void>;
  getProfile(): Promise<Profile | null>;
  saveProfile(profile: Profile): Promise<void>;
}

export interface ReviewService {
  list(productSlug: string): Promise<Review[]>;
  add(productSlug: string, review: NewReview): Promise<Review[]>;
}
