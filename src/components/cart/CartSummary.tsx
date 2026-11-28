import { useStore } from '@nanostores/preact';
import { Price } from '@/components/ui/Price';
import { routes } from '@/lib/routes';
import { $shipping, $total } from '@/stores/shipping';
import { ShippingCalculator } from './ShippingCalculator';

export function CartSummary({ subtotal }: { subtotal: number }) {
  const { selected } = useStore($shipping);
  const total = useStore($total);

  return (
    <div class="panel">
      <h2>Total no carrinho</h2>
      <table class="totals-table">
        <tbody>
          <tr>
            <th>Subtotal</th>
            <td>
              <Price value={subtotal} />
            </td>
          </tr>
          <tr>
            <th>Envio</th>
            <td>
              <ShippingCalculator name="shipping_method" />
            </td>
          </tr>
          <tr>
            <th>Total</th>
            <td>
              <strong>
                <Price value={total} />
              </strong>
              {!selected && <small> (sem frete)</small>}
            </td>
          </tr>
        </tbody>
      </table>
      <a class="checkout-btn" href={routes.checkout()}>
        Continuar para Finalização
      </a>
    </div>
  );
}
