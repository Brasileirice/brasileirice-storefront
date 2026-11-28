import { useStore } from '@nanostores/preact';
import { ShippingCalculator } from '@/components/cart/ShippingCalculator';
import { Price } from '@/components/ui/Price';
import { itemTitle, type CartItem } from '@/domain/cart/cart';
import { $total } from '@/stores/shipping';

export function OrderReview({ items, subtotal }: { items: CartItem[]; subtotal: number }) {
  const total = useStore($total);

  return (
    <table class="review-table">
      <thead>
        <tr>
          <th>Produto</th>
          <th>Subtotal</th>
        </tr>
      </thead>
      <tbody>
        {items.map((item) => (
          <tr key={item.key}>
            <td>
              {itemTitle(item)} <strong class="product-quantity">× {item.quantity}</strong>
            </td>
            <td>
              <Price value={item.lineTotal} />
            </td>
          </tr>
        ))}
      </tbody>
      <tfoot>
        <tr>
          <th>Subtotal</th>
          <td>
            <Price value={subtotal} />
          </td>
        </tr>
        <tr>
          <th>Envio</th>
          <td style="text-align:left">
            <ShippingCalculator name="checkout_shipping" />
          </td>
        </tr>
        <tr>
          <th>Total</th>
          <td>
            <strong>
              <Price value={total} />
            </strong>
          </td>
        </tr>
      </tfoot>
    </table>
  );
}
