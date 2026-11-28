import { normalizeText } from '@/lib/text';
import type { Category, ProductSummary } from './types';

export const MIN_SUGGESTION_LENGTH = 2;

export const categoryName = (categories: Category[], slug: string) =>
  categories.find((category) => category.slug === slug)?.name ?? slug;

/** Filtra por nome, categoria ou SKU, ignorando acentos e maiúsculas. */
export const searchProducts = <T extends ProductSummary>(
  products: T[],
  categories: Category[],
  query: string,
): T[] => {
  const needle = normalizeText(query).trim();
  if (!needle) return products;
  return products.filter((product) => {
    const names = product.categories.map((slug) => categoryName(categories, slug)).join(' ');
    return normalizeText(`${product.name} ${names} ${product.sku}`).includes(needle);
  });
};
