import { useEffect, useState } from 'preact/hooks';
import { QuantityInput } from '@/components/ui/QuantityInput';
import { maxQuantity } from '@/domain/cart/cart';
import {
  findVariation,
  isPurchasable,
  isSelectionComplete,
  isVariationAvailable,
  selectionFromQuery,
  toggleTerm,
  variationAttributes,
} from '@/domain/catalog/variations';
import type { Purchasable, Selection } from '@/domain/catalog/types';
import { currentQuery } from '@/lib/dom';
import { addToCart } from '@/stores/cart';
import { announceAddedToCart } from '@/stores/ui';
import { Swatches } from './Swatches';

const UNAVAILABLE = 'Desculpe, este produto não está disponível. Escolha uma combinação diferente.';

interface Props {
  product: Purchasable & { name: string };
  /** Descrição curta em texto puro, repetida junto à disponibilidade. */
  summary: string;
}

/** Escolha de variações, quantidade e botão de compra. */
export function ProductPurchase({ product, summary }: Props) {
  const [selection, setSelection] = useState<Selection>({});
  const [quantity, setQuantity] = useState(1);
  const [notice, setNotice] = useState('');
  useEffect(() => setSelection(selectionFromQuery(product, currentQuery())), []);

  const attributes = variationAttributes(product);
  const complete = isSelectionComplete(product, selection);
  const variation = attributes.length && complete ? findVariation(product, selection) : undefined;
  const available = isVariationAvailable(variation);
  const max = maxQuantity(variation);
  const blocked = attributes.length > 0 && !available;

  const change = (next: Selection) => {
    setSelection(next);
    setNotice('');
    const match = isSelectionComplete(product, next) ? findVariation(product, next) : undefined;
    setQuantity((current) => Math.min(current, maxQuantity(match)));
  };

  const submit = (event: Event) => {
    event.preventDefault();
    if (!complete) {
      setNotice('Selecione as opções do produto antes de adicioná-lo ao seu carrinho.');
    } else if (!isPurchasable(product)) {
      setNotice('Este produto ainda não está disponível para compra. Fale conosco pelo WhatsApp.');
    } else if (addToCart(product, selection, quantity)) {
      setNotice('');
      announceAddedToCart();
    } else {
      setNotice(UNAVAILABLE);
    }
  };

  return (
    <form class="cart-form" noValidate onSubmit={submit}>
      {attributes.length > 0 && (
        <div class="variations">
          {attributes.map((attribute) => (
            <div class="variations__row" key={attribute.name}>
              {attributes.length > 1 && <span class="variations__label">{attribute.name}</span>}
              <Swatches
                detailed
                product={product}
                attribute={attribute}
                selection={selection}
                onPick={(slug, enabled) => {
                  /* Escolher um termo indisponível recomeça a combinação a partir dele. */
                  change(
                    toggleTerm(
                      enabled ? selection : { [attribute.name]: selection[attribute.name] ?? '' },
                      attribute.name,
                      slug,
                    ),
                  );
                }}
              />
            </div>
          ))}
          <a
            href="#"
            class={
              Object.values(selection).some(Boolean)
                ? 'reset-variations is-visible'
                : 'reset-variations'
            }
            onClick={(event) => {
              event.preventDefault();
              change({});
            }}
          >
            Limpar
          </a>
        </div>
      )}
      <div class="single-variation" aria-live="polite">
        {variation && (
          <>
            {summary && <p>{summary}</p>}
            <p class="stock-line">
              <strong>Disponibilidade:</strong>{' '}
              {available ? (
                <span class="in-stock">
                  {variation.stock ? `${variation.stock} em estoque` : 'Em estoque'}
                </span>
              ) : (
                <span class="out-of-stock">{UNAVAILABLE}</span>
              )}
            </p>
          </>
        )}
      </div>
      <div class="add-to-cart-row">
        <QuantityInput
          value={quantity}
          min={1}
          max={max}
          label={`${product.name} quantidade`}
          onChange={setQuantity}
        />
        <button type="submit" class={blocked ? 'single-add is-disabled' : 'single-add'}>
          Adicionar ao carrinho
        </button>
      </div>
      <p class={notice ? 'product-notice is-visible' : 'product-notice'} role="alert">
        {notice}
      </p>
    </form>
  );
}
