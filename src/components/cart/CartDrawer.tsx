import { useStore } from '@nanostores/preact';
import { useEffect, useRef, useState } from 'preact/hooks';
import { Icon } from '@/components/ui/Icon';
import { $drawerOpen, closeDrawer, openDrawer } from '@/stores/ui';
import { CartCount } from './CartCount';
import { DrawerContent } from './DrawerContent';

/**
 * Carrinho lateral. Qualquer elemento com `data-open-drawer` o abre; sem JavaScript,
 * o link continua levando à página do carrinho.
 */
export function CartDrawer() {
  const open = useStore($drawerOpen);
  /* O conteúdo (e o catálogo) só é carregado depois da primeira abertura. */
  const [wasOpened, setWasOpened] = useState(false);
  const closeButton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (!(event.target as Element).closest('[data-open-drawer]')) return;
      event.preventDefault();
      openDrawer();
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') closeDrawer();
    };
    document.addEventListener('click', onClick);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('click', onClick);
      document.removeEventListener('keydown', onKey);
    };
  }, []);

  useEffect(() => {
    document.body.classList.toggle('drawer-open', open);
    if (!open) return;
    setWasOpened(true);
    const timer = setTimeout(() => closeButton.current?.focus(), 50);
    return () => clearTimeout(timer);
  }, [open]);

  return (
    <>
      <div class="drawer-overlay" onClick={closeDrawer} />
      <div
        class="drawer"
        id="cart-drawer"
        role="dialog"
        aria-modal="true"
        aria-labelledby="drawer-title"
        aria-hidden={!open}
        inert={!open}
      >
        <div class="drawer__head">
          <button
            ref={closeButton}
            class="drawer__close"
            type="button"
            aria-label="Fechar carrinho"
            onClick={closeDrawer}
          >
            <Icon name="close" />
          </button>
          <span class="drawer__title" id="drawer-title">
            Revise seu carrinho
          </span>
          <CartCount class="drawer__count" />
        </div>
        {wasOpened && <DrawerContent />}
      </div>
    </>
  );
}
