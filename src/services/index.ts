/**
 * Ponto único de composição. Para ligar o back-end, troque aqui a implementação
 * correspondente; o restante do front-end depende só de `contracts.ts`.
 */
import { SHIPPING_RULES } from '@/config/shipping';
import { routes } from '@/lib/routes';
import { viaCepService } from './http/address';
import { createHttpCatalogService } from './http/catalog';
import { createDemoAuthService } from './local/auth';
import { createLocalCustomerService } from './local/customer';
import { createLocalOrderService } from './local/orders';
import { createLocalReviewService } from './local/reviews';
import { createTableShippingService } from './local/shipping';
import { browserStore } from './storage';

export const catalogService = createHttpCatalogService(routes.catalogApi());
export const addressService = viaCepService;
export const shippingService = createTableShippingService(SHIPPING_RULES);
export const orderService = createLocalOrderService(browserStore);
export const authService = createDemoAuthService(browserStore);
export const customerService = createLocalCustomerService(browserStore);
export const reviewService = createLocalReviewService(browserStore);
