import { formatAmount } from '@/lib/money';

export function Price({ value }: { value: number }) {
  return (
    <span class="amount">
      <bdi>
        <span class="currency">R$</span>&nbsp;{formatAmount(value)}
      </bdi>
    </span>
  );
}
