import { useStore } from '@nanostores/preact';
import { $cartCount } from '@/stores/cart';

/** `data-count` permite esconder o contador vazio só com CSS. */
export function CartCount({
  class: className,
  describe = false,
}: {
  class?: string;
  describe?: boolean;
}) {
  const count = useStore($cartCount);
  return (
    <span class={className} data-count={count}>
      {count}
      {describe && <span class="screen-reader-text">{count === 1 ? ' item' : ' itens'}</span>}
    </span>
  );
}
