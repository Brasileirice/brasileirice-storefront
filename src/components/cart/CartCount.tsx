import { useStore } from '@nanostores/preact';
import { $cartCount } from '@/stores/cart';
import { $cartNotice } from '@/stores/ui';

/**
 * `data-count` permite esconder o contador vazio só com CSS. Com `bump`, o número pula
 * quando um item é adicionado (não ao carregar a página); a classe alterna para a
 * animação reiniciar a cada novo item.
 */
export function CartCount({
  class: className,
  describe = false,
  bump = false,
}: {
  class?: string;
  describe?: boolean;
  bump?: boolean;
}) {
  const count = useStore($cartCount);
  const notice = useStore($cartNotice);
  const bumpClass = bump && notice ? (notice.id % 2 ? ' is-bump' : ' is-bump-again') : '';
  return (
    <span class={(className ?? '') + bumpClass} data-count={count}>
      {count}
      {describe && <span class="screen-reader-text">{count === 1 ? ' item' : ' itens'}</span>}
    </span>
  );
}
