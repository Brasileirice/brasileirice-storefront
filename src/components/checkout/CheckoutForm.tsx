import { useStore } from '@nanostores/preact';
import { useEffect, useRef, useState } from 'preact/hooks';
import { Notice } from '@/components/ui/Notice';
import type { CartItem } from '@/domain/cart/cart';
import { validateCheckout, type FormError } from '@/domain/checkout/form';
import { buildOrderDraft, buildOrderMessage, type Order } from '@/domain/order/order';
import { STORE } from '@/config/store';
import { routes } from '@/lib/routes';
import { whatsappUrl } from '@/lib/whatsapp';
import { customerService, orderService } from '@/services';
import { $shipping } from '@/stores/shipping';
import { AddressFields } from './AddressFields';
import { CouponNotice } from './CouponNotice';
import { OrderReview } from './OrderReview';
import { PaymentMethods } from './PaymentMethods';
import { useCheckoutForm } from './useCheckoutForm';

interface Props {
  items: CartItem[];
  subtotal: number;
  onPlaced: (order: Order) => void;
}

export function CheckoutForm({ items, subtotal, onPlaced }: Props) {
  const { form, change, changeAddress, resolveCep } = useCheckoutForm();
  const { selected } = useStore($shipping);
  const [errors, setErrors] = useState<FormError[]>([]);
  const [sending, setSending] = useState(false);
  const errorBox = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (errors.length) errorBox.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }, [errors]);

  const submit = async (event: Event) => {
    event.preventDefault();
    if (sending) return;
    const found = validateCheckout(form, !!selected);
    setErrors(found);
    if (found.length || !selected) return;

    setSending(true);
    try {
      await customerService.saveAddresses({ billing: form.billing, shipping: form.shipping });
      const order = await orderService.create(buildOrderDraft(items, selected, form));
      window.open(
        whatsappUrl(STORE.whatsapp.number, buildOrderMessage(order)),
        '_blank',
        'noopener',
      );
      onPlaced(order);
    } catch (error) {
      console.error(error);
      setErrors([{ message: 'Não foi possível registrar o pedido. Tente novamente.' }]);
      setSending(false);
    }
  };

  return (
    <>
      {errors.length > 0 && (
        <div ref={errorBox}>
          <Notice type="error">
            {errors.map((error) => (
              <div key={`${error.field}${error.subject}${error.message}`}>
                {error.subject && <strong>{error.subject} </strong>}
                {error.message}
              </div>
            ))}
          </Notice>
        </div>
      )}
      <CouponNotice />
      <form class="checkout-grid" noValidate onSubmit={submit}>
        <div>
          <h3>Detalhes de cobrança</h3>
          <AddressFields
            kind="billing"
            value={form.billing}
            errors={errors}
            onChange={(changes) => changeAddress('billing', changes)}
            onCepResolved={(cep, address) => resolveCep('billing', cep, address)}
          />
          <h3 style="margin-top:20px">
            <label class="ship-different">
              <input
                type="checkbox"
                checked={form.shipToDifferentAddress}
                onChange={(event) =>
                  change({ shipToDifferentAddress: event.currentTarget.checked })
                }
              />{' '}
              <span>Entregar em um endereço diferente?</span>
            </label>
          </h3>
          <div class={form.shipToDifferentAddress ? 'shipping-fields is-open' : 'shipping-fields'}>
            <AddressFields
              kind="shipping"
              value={form.shipping}
              errors={errors}
              onChange={(changes) => changeAddress('shipping', changes)}
              onCepResolved={(cep, address) => resolveCep('shipping', cep, address)}
            />
          </div>
          <h3>Informação adicional</h3>
          <div class="fields">
            <p class="field">
              <label for="order-notes">
                Observações do pedido <span class="optional">(opcional)</span>
              </label>
              <textarea
                id="order-notes"
                placeholder="Observações sobre seu pedido, ex.: observações especiais sobre entrega."
                value={form.notes}
                onInput={(event) => change({ notes: event.currentTarget.value })}
              />
            </p>
          </div>
        </div>
        <div class="order-review">
          <h3>Seu pedido</h3>
          <div class="order-review__box">
            <OrderReview items={items} subtotal={subtotal} />
            <PaymentMethods
              value={form.paymentMethod}
              onChange={(paymentMethod) => change({ paymentMethod })}
            />
            <p class="privacy">
              Seus dados pessoais serão usados para processar seu pedido, apoiar sua experiência em
              todo este site e para outros fins descritos em nossa{' '}
              <a href={routes.policy('seguranca')}>política de privacidade</a>.
            </p>
            <label class="terms">
              <input
                type="checkbox"
                required
                checked={form.acceptedTerms}
                onChange={(event) => change({ acceptedTerms: event.currentTarget.checked })}
              />{' '}
              <span>
                Li e concordo com o(s){' '}
                <a href={routes.policy('trocas-e-devolucoes')} target="_blank">
                  termos e condições
                </a>{' '}
                do site <span style="color:red">*</span>
              </span>
            </label>
            <button type="submit" class="place-order" disabled={sending}>
              Finalizar pedido
            </button>
          </div>
        </div>
      </form>
    </>
  );
}
