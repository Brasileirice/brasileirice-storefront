import { ProductGrid } from '@/components/product/ProductGrid';
import { isPurchasable } from '@/domain/catalog/variations';
import type { Product } from '@/domain/catalog/types';
import { routes } from '@/lib/routes';

interface Props {
  products: Product[];
  inCart: Array<{ productId: number }>;
}

export function CrossSell({ products, inCart }: Props) {
  const suggestions = products
    .filter((p) => isPurchasable(p) && !inCart.some((item) => item.productId === p.id))
    .slice(0, 2);

  if (!suggestions.length) {
    return (
      <>
        <h2>Continue comprando</h2>
        <p>
          <a class="btn" href={routes.shop()}>
            Ver a loja
          </a>
        </p>
      </>
    );
  }

  return (
    <>
      <h2>Você pode se interessar por…</h2>
      <ProductGrid products={suggestions} />
    </>
  );
}
