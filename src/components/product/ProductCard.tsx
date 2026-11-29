import { useEffect, useRef, useState } from 'preact/hooks';
import { Icon } from '@/components/ui/Icon';
import { Price } from '@/components/ui/Price';
import {
  isPurchasable,
  isSelectionComplete,
  selectionToQuery,
  toggleTerm,
  variationAttributes,
} from '@/domain/catalog/variations';
import type { ProductSummary, Selection } from '@/domain/catalog/types';
import { observeReveal } from '@/lib/dom';
import { routes } from '@/lib/routes';
import { addToCart } from '@/stores/cart';
import { announceAddedToCart } from '@/stores/ui';
import { Swatches } from './Swatches';

export function ProductCard({ product }: { product: ProductSummary }) {
  const [selection, setSelection] = useState<Selection>({});
  const element = useRef<HTMLLIElement>(null);
  const url = routes.product(product.slug);
  const [cover, hover] = product.images;
  const attributes = variationAttributes(product);
  const purchasable = isPurchasable(product);

  useEffect(() => {
    if (element.current) observeReveal(element.current);
  }, []);

  const quickAdd = () => {
    if (!isSelectionComplete(product, selection)) {
      /* Falta escolher algo: leva ao produto mantendo o que já foi marcado. */
      location.href = routes.product(product.slug, selectionToQuery(selection));
    } else if (addToCart(product, selection)) {
      announceAddedToCart();
    }
  };

  return (
    <li class="product-card reveal" ref={element}>
      <a class="product-card__media" href={url} aria-label={product.name}>
        {cover && <img src={cover.thumb} alt={cover.alt} loading="lazy" width="300" height="420" />}
        {hover && (
          <img class="img-hover" src={hover.thumb} alt="" loading="lazy" width="300" height="420" />
        )}
      </a>
      {purchasable && (
        <button
          type="button"
          class="product-card__quick"
          aria-label={`Adicionar ${product.name} ao carrinho`}
          title="Adicionar ao carrinho"
          onClick={quickAdd}
        >
          <Icon name="bag" />
        </button>
      )}
      <h2 class="product-card__title">
        <a href={url}>{product.name}</a>
      </h2>
      {purchasable && product.price > 0 && (
        <span class="price">
          <Price value={product.price} />
        </span>
      )}
      {!purchasable && <span class="price price--unavailable">Indisponível</span>}
      {attributes.map((attribute) => (
        <Swatches
          key={attribute.name}
          product={product}
          attribute={attribute}
          selection={selection}
          onPick={(slug, available) => {
            if (available) setSelection(toggleTerm(selection, attribute.name, slug));
          }}
        />
      ))}
    </li>
  );
}
