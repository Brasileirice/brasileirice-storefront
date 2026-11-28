import type { Product } from '@/domain/catalog/types';
import { emptyAddress, type CheckoutForm } from '@/domain/checkout/form';

export const makeProduct = (overrides: Partial<Product> = {}): Product => ({
  id: 1,
  slug: 'top-teste',
  name: 'Top Teste',
  sku: 'T001',
  price: 100,
  releaseOrder: 1,
  categories: ['tops'],
  images: [{ thumb: '/thumb.webp', full: '/full.webp', alt: 'Top Teste' }],
  shortDescriptionHtml: '',
  descriptionHtml: '',
  attributes: [],
  variations: [],
  details: {},
  ...overrides,
});

/** Duas cores × dois tamanhos, com uma combinação sem preço e outra sem estoque. */
export const makeVariableProduct = () =>
  makeProduct({
    id: 2,
    slug: 'saida-teste',
    name: 'Saída Teste',
    attributes: [
      {
        name: 'Cor',
        terms: [
          { slug: 'azul', name: 'Azul' },
          { slug: 'vermelho', name: 'Vermelho' },
        ],
      },
      {
        name: 'Tamanho',
        terms: [
          { slug: 'p', name: 'P' },
          { slug: 'm', name: 'M' },
        ],
      },
    ],
    variations: [
      { id: 10, attributes: { Cor: 'azul', Tamanho: 'p' }, price: 150, inStock: true, stock: 2 },
      { id: 11, attributes: { Cor: 'azul', Tamanho: 'm' }, price: 0, inStock: true, stock: null },
      {
        id: 12,
        attributes: { Cor: 'vermelho', Tamanho: 'p' },
        price: 150,
        inStock: false,
        stock: 0,
      },
      {
        id: 13,
        attributes: { Cor: 'vermelho', Tamanho: 'm' },
        price: 160,
        inStock: true,
        stock: null,
      },
    ],
  });

export const makeCheckoutForm = (overrides: Partial<CheckoutForm> = {}): CheckoutForm => ({
  billing: {
    ...emptyAddress(),
    firstName: 'Maria',
    lastName: 'Silva',
    postcode: '19800-150',
    address1: 'Rua das Flores, 10',
    city: 'Assis',
    email: 'maria@example.com',
  },
  shipping: emptyAddress(),
  shipToDifferentAddress: false,
  notes: '',
  paymentMethod: 'Pix',
  acceptedTerms: true,
  ...overrides,
});
