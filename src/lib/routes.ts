/** Todas as URLs internas passam por aqui, respeitando a subpasta de publicação. */
const base = import.meta.env.BASE_URL.replace(/\/?$/, '/');

export const withBase = (path: string) => base + path.replace(/^\//, '');

const withQuery = (path: string, query?: string) => (query ? `${path}?${query}` : path);

export const routes = {
  home: () => withBase(''),
  shop: (query?: string) => withQuery(withBase('loja/'), query),
  search: (term: string) => routes.shop(new URLSearchParams({ s: term }).toString()),
  category: (slug: string) => withBase(`categoria/${slug}/`),
  product: (slug: string, query?: string) => withQuery(withBase(`produto/${slug}/`), query),
  cart: () => withBase('carrinho/'),
  checkout: (query?: string) => withQuery(withBase('checkout/'), query),
  /** `placed` marca a visita logo após finalizar, para mostrar a confirmação. */
  order: (number: string, placed = false) =>
    routes.checkout(
      new URLSearchParams({ pedido: number, ...(placed ? { novo: '1' } : {}) }).toString(),
    ),
  account: (tab?: string) => withQuery(withBase('minha-conta/'), tab && `aba=${tab}`),
  about: () => withBase('sobre/'),
  contact: () => withBase('contato/'),
  policy: (slug: string) => withBase(`${slug}/`),
  catalogApi: () => withBase('api/catalog.json'),
};
