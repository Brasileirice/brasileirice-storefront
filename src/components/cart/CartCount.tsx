import { useStore } from '@nanostores/preact';
import { $cartCount } from '@/stores/cart';

export function CartCount({ class: className }: { class?: string }) {
  return <span class={className}>{useStore($cartCount)}</span>;
}
