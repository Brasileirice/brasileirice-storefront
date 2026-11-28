import { PAYMENT_METHODS } from '@/config/store';

export function PaymentMethods({
  value,
  onChange,
}: {
  value: string;
  onChange: (id: string) => void;
}) {
  return (
    <ul class="payment-methods">
      {PAYMENT_METHODS.map((method) => (
        <li key={method.id} class={value === method.id ? 'is-active' : ''}>
          <label>
            <input
              type="radio"
              name="payment"
              value={method.id}
              checked={value === method.id}
              onChange={() => onChange(method.id)}
            />{' '}
            {method.id}
            {method.badges.length > 0 && (
              <span class="pm-badges">
                {method.badges.map((badge) => (
                  <span key={badge}>{badge}</span>
                ))}
              </span>
            )}
          </label>
          <p class="pm-desc">{method.description}</p>
        </li>
      ))}
    </ul>
  );
}
