/**
 * SÓ DESENVOLVIMENTO — conta de exemplo para ver "Minha Conta" preenchida.
 *
 * Grava no armazenamento do navegador um usuário, endereços e três pedidos com status
 * diferentes. É carregado por import dinâmico atrás de `import.meta.env.DEV`, então não
 * entra no build de produção. Depende do formato das implementações locais: quando o
 * back-end existir, a conta de teste deve vir de um seed do servidor.
 *
 * Os dados são fictícios. O login de demonstração aceita qualquer senha.
 */
import type { Profile, User } from '@/domain/account/account';
import type { Address } from '@/domain/checkout/form';
import { formatDeliveryAddress, type Order } from '@/domain/order/order';
import type { SavedAddresses } from '../contracts';
import type { KeyValueStore } from '../storage';

export const DEMO_EMAIL = 'cliente.teste@brasileirice.test';

const address: Address = {
  firstName: 'Cliente',
  lastName: 'Teste',
  country: 'BR',
  postcode: '19800-000',
  address1: 'Rua das Palmeiras, 120',
  address2: 'Apto 34',
  city: 'Assis',
  state: 'SP',
  phone: '(18) 90000-0000',
  email: DEMO_EMAIL,
};

const daysAgo = (days: number) => new Date(Date.now() - days * 86_400_000).toISOString();

const customer = { name: 'Cliente Teste', email: DEMO_EMAIL, phone: address.phone };
const deliveryAddress = formatDeliveryAddress(address);

/** Do mais recente para o mais antigo, como o serviço de pedidos devolve. */
const orders = (): Order[] => [
  {
    number: '000103',
    createdAt: daysAgo(1),
    status: 'Aguardando pagamento',
    items: [
      { title: 'Top Anitta Listra Colorida - P', quantity: 1, unitPrice: 149, total: 149 },
      { title: 'Calcinha Mana Listra Colorida - P', quantity: 1, unitPrice: 147, total: 147 },
    ],
    subtotal: 296,
    shipping: { id: 'sedex', name: 'Sedex', days: 4, cost: 26.46 },
    total: 322.46,
    paymentMethod: 'Pix',
    customer,
    deliveryAddress,
    notes: '',
  },
  {
    number: '000102',
    createdAt: daysAgo(12),
    status: 'Enviado',
    items: [{ title: 'Maiô Nancy Verde Croco - M', quantity: 1, unitPrice: 298, total: 298 }],
    subtotal: 298,
    shipping: { id: 'pac', name: 'PAC', days: 8, cost: 23.17 },
    total: 321.17,
    paymentMethod: 'Cartão de crédito',
    customer,
    deliveryAddress,
    notes: 'Entregar na portaria.',
  },
  {
    number: '000101',
    createdAt: daysAgo(40),
    status: 'Entregue',
    items: [
      { title: 'Açucena Toile de Jouy - M', quantity: 1, unitPrice: 149, total: 149 },
      { title: 'Calcinha Margareth Croco - M', quantity: 2, unitPrice: 165, total: 330 },
    ],
    subtotal: 479,
    shipping: { id: 'jadlog', name: 'Jadlog Package', days: 7, cost: 25.5 },
    total: 504.5,
    paymentMethod: 'Mercado Pago',
    customer,
    deliveryAddress,
    notes: '',
  },
];

/** Substitui usuário, perfil, endereços e pedidos guardados no navegador pelos de exemplo. */
export const loadDemoAccount = (store: KeyValueStore): User => {
  const user: User = { email: DEMO_EMAIL, since: daysAgo(60) };
  const addresses: SavedAddresses = { billing: address, shipping: address };
  store.set('user', user);
  store.set('addresses', addresses);
  store.set('orders', orders());
  const profile: Profile = {
    firstName: 'Cliente',
    lastName: 'Teste',
    phone: address.phone,
    birthDate: '1995-01-15',
    newsletter: true,
  };
  store.set('profile', profile);
  return user;
};
