import { atom, computed, onSet } from 'nanostores';
import {
  addToLines,
  countItems,
  parseCartLines,
  removeLine,
  resolveCart,
  setLineQuantity,
  subtotal,
  type CartItem,
  type CartLine,
} from '@/domain/cart/cart';
import type { Purchasable, Selection } from '@/domain/catalog/types';
import { browserStore, STORAGE_PREFIX } from '@/services/storage';
import { $catalog, type CatalogState } from './catalog';

const KEY = 'cart';
const read = () => parseCartLines(browserStore.get<unknown>(KEY, []));

export const $cartLines = atom<CartLine[]>(read());

const save = (lines: CartLine[]) => {
  browserStore.set(KEY, lines);
  $cartLines.set(lines);
};

/* Ao receber o catálogo, descarta o que saiu de venda e ajusta quantidades ao estoque. */
onSet($catalog, ({ newValue }) => {
  if (newValue.status !== 'ready') return;
  const current = $cartLines.get();
  const valid = resolveCart(current, newValue.catalog.products).map(
    ({ productId, variationId, selection, quantity }) => ({
      productId,
      variationId,
      selection,
      quantity,
    }),
  );
  if (valid.length !== current.length || countItems(valid) !== countItems(current)) save(valid);
});

/* Mantém abas abertas em sincronia. */
if (typeof window !== 'undefined') {
  window.addEventListener('storage', (event) => {
    if (event.key === STORAGE_PREFIX + KEY) $cartLines.set(read());
  });
}

export interface CartView {
  status: CatalogState['status'];
  items: CartItem[];
  count: number;
  subtotal: number;
}

export const $cart = computed([$cartLines, $catalog], (lines, state): CartView => {
  const items = state.status === 'ready' ? resolveCart(lines, state.catalog.products) : [];
  return {
    status: state.status,
    items,
    count: state.status === 'ready' ? countItems(items) : countItems(lines),
    subtotal: subtotal(items),
  };
});

export const $cartCount = computed($cartLines, countItems);

/** `false` quando a combinação escolhida não pode ser comprada. */
export const addToCart = (product: Purchasable, selection: Selection, quantity = 1) => {
  const lines = addToLines($cartLines.get(), product, selection, quantity);
  if (!lines) return false;
  save(lines);
  return true;
};

export const setCartQuantity = (key: string, quantity: number, max?: number) =>
  save(setLineQuantity($cartLines.get(), key, quantity, max));

export const removeFromCart = (key: string) => save(removeLine($cartLines.get(), key));

export const clearCart = () => save([]);
