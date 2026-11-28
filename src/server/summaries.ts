import type { Product, ProductSummary } from '@/domain/catalog/types';

/** Reduz o produto ao que os cartões usam, para não inflar o HTML com descrições. */
export const toSummary = ({
  id,
  slug,
  name,
  sku,
  price,
  releaseOrder,
  categories,
  images,
  attributes,
  variations,
}: Product): ProductSummary => ({
  id,
  slug,
  name,
  sku,
  price,
  releaseOrder,
  categories,
  images: images.slice(0, 2),
  attributes,
  variations,
});
