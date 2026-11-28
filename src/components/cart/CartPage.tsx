import { useStore } from '@nanostores/preact';
import { useEffect, useState } from 'preact/hooks';
import { CatalogPending, EmptyCart, Notice } from '@/components/ui/Notice';
import { $cart } from '@/stores/cart';
import { $catalog } from '@/stores/catalog';
import { CartSummary } from './CartSummary';
import { CartTable } from './CartTable';
import { CrossSell } from './CrossSell';

export interface Flash {
  type: 'success' | 'error';
  message: string;
}

export function CartPage() {
  const cart = useStore($cart);
  const catalog = useStore($catalog);
  const [flash, setFlash] = useState<Flash | null>(null);

  useEffect(() => {
    if (!flash) return;
    const timer = setTimeout(() => setFlash(null), 5000);
    return () => clearTimeout(timer);
  }, [flash]);

  if (cart.count === 0) return <EmptyCart />;
  if (catalog.status !== 'ready') return <CatalogPending status={catalog.status} />;

  return (
    <>
      {flash && <Notice type={flash.type}>{flash.message}</Notice>}
      <CartTable items={cart.items} onFlash={setFlash} />
      <div class="cart-bottom">
        <div class="panel">
          <CrossSell products={catalog.catalog.products} inCart={cart.items} />
        </div>
        <CartSummary subtotal={cart.subtotal} />
      </div>
    </>
  );
}
