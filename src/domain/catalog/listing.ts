import type { ProductSummary } from './types';

export const PRODUCTS_PER_PAGE = 8;

export const SORT_OPTIONS = [
  { value: 'menu_order', label: 'Ordenação padrão' },
  { value: 'popularity', label: 'Ordenar por popularidade' },
  { value: 'rating', label: 'Ordenar por média de classificação' },
  { value: 'date', label: 'Ordenar por mais recente' },
  { value: 'price', label: 'Ordenar por preço: menor para maior' },
  { value: 'price-desc', label: 'Ordenar por preço: maior para menor' },
] as const;

export type SortKey = (typeof SORT_OPTIONS)[number]['value'];

export const parseSortKey = (value: string | null): SortKey =>
  SORT_OPTIONS.find((option) => option.value === value)?.value ?? 'menu_order';

type Comparator = (a: ProductSummary, b: ProductSummary) => number;

const byName: Comparator = (a, b) => a.name.localeCompare(b.name, 'pt-BR', { sensitivity: 'base' });
const byNewest: Comparator = (a, b) => b.releaseOrder - a.releaseOrder;

/* Popularidade e avaliação ainda não existem sem back-end: caem em "mais recente". */
const comparators: Record<SortKey, Comparator> = {
  menu_order: byName,
  popularity: byNewest,
  rating: byNewest,
  date: byNewest,
  price: (a, b) => a.price - b.price || byName(a, b),
  'price-desc': (a, b) => b.price - a.price || byName(a, b),
};

export const sortProducts = <T extends ProductSummary>(products: T[], key: SortKey): T[] =>
  [...products].sort(comparators[key]);

export interface Page<T> {
  items: T[];
  page: number;
  pageCount: number;
  total: number;
  /** Posição (a partir de 1) do primeiro e do último item exibidos. */
  from: number;
  to: number;
}

export const paginate = <T>(
  items: T[],
  requested: number,
  perPage = PRODUCTS_PER_PAGE,
): Page<T> => {
  const total = items.length;
  const pageCount = Math.max(1, Math.ceil(total / perPage));
  const page = Math.min(pageCount, Math.max(1, Math.trunc(requested) || 1));
  const start = (page - 1) * perPage;
  return {
    items: items.slice(start, start + perPage),
    page,
    pageCount,
    total,
    from: total ? start + 1 : 0,
    to: Math.min(page * perPage, total),
  };
};

export const resultCountLabel = ({ total, pageCount, from, to }: Page<unknown>) => {
  if (!total) return '';
  if (total === 1) return 'Exibindo o único resultado';
  if (pageCount === 1) return `Exibindo todos os ${total} resultados`;
  return `Exibindo ${from}–${to} de ${total} resultados`;
};
