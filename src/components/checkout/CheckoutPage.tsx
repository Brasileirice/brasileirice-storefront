import { useStore } from '@nanostores/preact';
import { useEffect, useState } from 'preact/hooks';
import { CatalogPending, EmptyCart, Notice } from '@/components/ui/Notice';
import { PageTitle } from '@/components/ui/PageTitle';
import type { Order } from '@/domain/order/order';
import { currentQuery } from '@/lib/dom';
import { routes } from '@/lib/routes';
import { orderService } from '@/services';
import { $cart, clearCart } from '@/stores/cart';
import { CheckoutForm } from './CheckoutForm';
import { OrderDetails } from './OrderDetails';

/** Detalhes de um pedido, em `?pedido=123456` (com `&novo=1` logo após a compra). */
function PlacedOrder({ number, justPlaced }: { number: string; justPlaced: boolean }) {
  const [order, setOrder] = useState<Order | null | undefined>(undefined);
  useEffect(() => {
    void orderService.find(number).then(setOrder);
  }, [number]);

  return (
    <>
      <PageTitle
        title={justPlaced ? 'Pedido recebido' : 'Detalhes do pedido'}
        trail={
          justPlaced
            ? undefined
            : [
                { label: 'Minha conta', href: routes.account() },
                { label: 'Pedidos', href: routes.account('pedidos') },
              ]
        }
      />
      <div class="container checkout-page">
        {order && <OrderDetails order={order} justPlaced={justPlaced} />}
        {order === null && <Notice>Pedido não encontrado.</Notice>}
      </div>
    </>
  );
}

function Checkout() {
  const cart = useStore($cart);
  const [placed, setPlaced] = useState(false);

  const content = () => {
    /* Enquanto navega para a confirmação, o carrinho já está vazio. */
    if (placed) return <Notice>Carregando…</Notice>;
    if (cart.count === 0) return <EmptyCart />;
    if (cart.status !== 'ready') return <CatalogPending status={cart.status} />;
    return (
      <CheckoutForm
        items={cart.items}
        subtotal={cart.subtotal}
        onPlaced={(order) => {
          setPlaced(true);
          clearCart();
          location.href = routes.order(order.number, true);
        }}
      />
    );
  };

  return (
    <>
      <PageTitle title="Checkout" />
      <div class="container checkout-page">{content()}</div>
    </>
  );
}

export function CheckoutPage() {
  const query = currentQuery();
  const number = query.get('pedido');
  return number ? (
    <PlacedOrder number={number} justPlaced={query.get('novo') === '1'} />
  ) : (
    <Checkout />
  );
}
