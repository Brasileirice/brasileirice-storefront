import { useStore } from '@nanostores/preact';
import { useEffect, useState } from 'preact/hooks';
import { Icon } from '@/components/ui/Icon';
import { $cartNotice, openDrawer } from '@/stores/ui';
import { CartCount } from './CartCount';

export function FloatingCartButton() {
  const notice = useStore($cartNotice);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!notice) return;
    setVisible(true);
    const timer = setTimeout(() => setVisible(false), 1800);
    return () => clearTimeout(timer);
  }, [notice]);

  return (
    <button
      /* A troca de classe reinicia a animação a cada item adicionado. */
      class={notice ? `fab-cart ${notice.id % 2 ? 'is-bump' : 'is-bump-again'}` : 'fab-cart'}
      type="button"
      aria-label="Abrir carrinho"
      onClick={openDrawer}
    >
      <CartCount class="fab-cart__count" />
      <Icon name="cart" />
      <span class={visible ? 'fab-cart__toast is-visible' : 'fab-cart__toast'} aria-live="polite">
        {notice?.text}
      </span>
    </button>
  );
}
