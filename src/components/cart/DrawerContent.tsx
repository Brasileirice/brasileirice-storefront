import { useStore } from '@nanostores/preact';
import { useState } from 'preact/hooks';
import { Icon } from '@/components/ui/Icon';
import { CatalogPending } from '@/components/ui/Notice';
import { itemTitle, type CartItem } from '@/domain/cart/cart';
import { selectionToQuery } from '@/domain/catalog/variations';
import { formatMoney } from '@/lib/money';
import { routes } from '@/lib/routes';
import { $cart, removeFromCart, setCartQuantity } from '@/stores/cart';
import { $shipping, $total } from '@/stores/shipping';

function DrawerItem({ item }: { item: CartItem }) {
  const [removing, setRemoving] = useState(false);
  const url = routes.product(item.slug, selectionToQuery(item.selection));
  const set = (quantity: number) => setCartQuantity(item.key, quantity, item.maxQuantity);

  return (
    <div class="drawer-item" style={removing ? 'opacity:.3' : undefined}>
      <a href={url}>
        <img src={item.image} alt="" />
      </a>
      <div>
        <a class="drawer-item__name" href={url}>
          {itemTitle(item)}
        </a>
        <span class="drawer-item__price">{formatMoney(item.lineTotal)}</span>
        <button
          class="drawer-item__remove"
          type="button"
          onClick={() => {
            setRemoving(true);
            setTimeout(() => removeFromCart(item.key), 150);
          }}
        >
          Remover
        </button>
      </div>
      <div class="drawer-qty">
        <button type="button" aria-label="Aumentar" onClick={() => set(item.quantity + 1)}>
          <Icon name="up" />
        </button>
        <input
          type="number"
          min="0"
          max={item.maxQuantity}
          value={item.quantity}
          aria-label={`Quantidade de ${item.name}`}
          onChange={(event) => {
            set(Number(event.currentTarget.value));
            event.currentTarget.value = String(
              Math.min(item.maxQuantity, Number(event.currentTarget.value)),
            );
          }}
        />
        <button type="button" aria-label="Diminuir" onClick={() => set(item.quantity - 1)}>
          <Icon name="down" />
        </button>
      </div>
    </div>
  );
}

function CouponField() {
  const [open, setOpen] = useState(false);
  const [code, setCode] = useState('');
  const [message, setMessage] = useState('');

  return (
    <>
      <button
        class="coupon-toggle"
        type="button"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        Tem um código de desconto? <Icon name="plus" />
      </button>
      <form
        class={open ? 'coupon-form is-open' : 'coupon-form'}
        onSubmit={(event) => {
          event.preventDefault();
          /* Não há cupons cadastrados: a validação virá do back-end. */
          setMessage(
            code.trim() ? `O cupom "${code.trim()}" não existe!` : 'Digite um código de cupom.',
          );
        }}
      >
        <input
          type="text"
          placeholder="Código do cupom"
          aria-label="Código do cupom"
          value={code}
          onInput={(event) => setCode(event.currentTarget.value)}
        />
        <button type="submit">Aplicar</button>
      </form>
      <p class={message ? 'coupon-msg is-visible' : 'coupon-msg'} role="alert">
        {message}
      </p>
    </>
  );
}

export function DrawerContent() {
  const cart = useStore($cart);
  const { selected } = useStore($shipping);
  const total = useStore($total);
  const empty = cart.count === 0;

  if (!empty && cart.status !== 'ready') {
    return (
      <div class="drawer__body">
        <CatalogPending status={cart.status} />
      </div>
    );
  }

  if (empty) {
    return (
      <div class="drawer__body">
        <div class="drawer__empty">
          <Icon name="bag" />
          <p>Seu carrinho está vazio.</p>
          <a class="btn" href={routes.shop()}>
            Voltar para a loja
          </a>
        </div>
      </div>
    );
  }

  return (
    <>
      <div class="drawer__body">
        {cart.items.map((item) => (
          <DrawerItem key={item.key} item={item} />
        ))}
      </div>
      <div class="drawer__foot">
        <CouponField />
        <div class="totals">
          <div class="totals__row">
            <span>Subtotal</span>
            <span>{formatMoney(cart.subtotal)}</span>
          </div>
          <div class="totals__row">
            <span>Envio</span>
            <span>
              {selected ? formatMoney(selected.cost) : <small>Calculado no carrinho</small>}
            </span>
          </div>
          <div class="totals__row totals__row--total">
            <span>Total</span>
            <strong>{formatMoney(total)}</strong>
          </div>
        </div>
        <div class="drawer__checkout">
          <a href={routes.checkout()}>
            Fazer o check-out <span aria-hidden="true">→</span>
          </a>
          <a class="drawer__cartlink" href={routes.cart()}>
            Ver carrinho completo
          </a>
        </div>
      </div>
    </>
  );
}
