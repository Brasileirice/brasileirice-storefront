import { useState } from 'preact/hooks';
import { Price } from '@/components/ui/Price';
import { QuantityInput } from '@/components/ui/QuantityInput';
import { itemTitle, type CartItem } from '@/domain/cart/cart';
import { selectionToQuery } from '@/domain/catalog/variations';
import { routes } from '@/lib/routes';
import { removeFromCart, setCartQuantity } from '@/stores/cart';
import type { Flash } from './CartPage';

interface Props {
  items: CartItem[];
  onFlash: (flash: Flash) => void;
}

export function CartTable({ items, onFlash }: Props) {
  /* Quantidades editadas ficam em rascunho até "Atualizar carrinho". */
  const [drafts, setDrafts] = useState<Record<string, number>>({});
  const [coupon, setCoupon] = useState('');

  const update = () => {
    for (const item of items) {
      const quantity = drafts[item.key];
      if (quantity !== undefined) setCartQuantity(item.key, quantity, item.maxQuantity);
    }
    setDrafts({});
    onFlash({ type: 'success', message: 'Carrinho atualizado.' });
  };

  const applyCoupon = () => {
    const code = coupon.trim();
    onFlash({
      type: 'error',
      message: code ? `O cupom "${code}" não existe!` : 'Insira um código de cupom.',
    });
  };

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        update();
      }}
    >
      <table class="shop-table">
        <thead>
          <tr>
            <th class="product-remove">
              <span class="screen-reader-text">Remover item</span>
            </th>
            <th class="product-thumbnail">
              <span class="screen-reader-text">Imagem</span>
            </th>
            <th>Produto</th>
            <th>Preço</th>
            <th>Quantidade</th>
            <th>Subtotal</th>
          </tr>
        </thead>
        <tbody>
          {items.map((item) => {
            const url = routes.product(item.slug, selectionToQuery(item.selection));
            return (
              <tr key={item.key}>
                <td class="product-remove">
                  <button
                    type="button"
                    class="remove"
                    aria-label={`Remover ${item.name}`}
                    onClick={() => removeFromCart(item.key)}
                  >
                    ×
                  </button>
                </td>
                <td class="product-thumbnail">
                  <a href={url}>
                    <img src={item.image} alt="" />
                  </a>
                </td>
                <td class="product-name" data-title="Produto">
                  <a href={url}>{itemTitle(item)}</a>
                </td>
                <td data-title="Preço">
                  <Price value={item.unitPrice} />
                </td>
                <td data-title="Quantidade">
                  <QuantityInput
                    value={drafts[item.key] ?? item.quantity}
                    min={0}
                    max={item.maxQuantity}
                    label="Quantidade"
                    onChange={(quantity) =>
                      setDrafts((current) => ({ ...current, [item.key]: quantity }))
                    }
                  />
                </td>
                <td data-title="Subtotal">
                  <Price value={item.lineTotal} />
                </td>
              </tr>
            );
          })}
          <tr class="cart-actions">
            <td colSpan={6}>
              <div class="coupon">
                <input
                  type="text"
                  placeholder="Código do cupom"
                  aria-label="Código do cupom"
                  value={coupon}
                  onInput={(event) => setCoupon(event.currentTarget.value)}
                />
                <button type="button" class="btn" onClick={applyCoupon}>
                  Aplicar cupom
                </button>
              </div>
              <button type="submit" class="btn">
                Atualizar carrinho
              </button>
            </td>
          </tr>
        </tbody>
      </table>
    </form>
  );
}
