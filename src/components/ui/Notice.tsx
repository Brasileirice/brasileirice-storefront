import type { ComponentChildren } from 'preact';
import { routes } from '@/lib/routes';

export function Notice({
  type,
  children,
}: {
  type?: 'success' | 'error';
  children: ComponentChildren;
}) {
  return (
    <div class={type ? `notice notice--${type}` : 'notice'} role={type ? 'alert' : undefined}>
      {children}
    </div>
  );
}

export function EmptyCart() {
  return (
    <>
      <Notice>Seu carrinho está vazio.</Notice>
      <div class="cart-empty">
        <a class="btn" href={routes.shop()}>
          Retornar para a loja
        </a>
      </div>
    </>
  );
}

/** Estado exibido enquanto o catálogo não chega (ou se a busca falhar). */
export function CatalogPending({ status }: { status: 'loading' | 'error' }) {
  return status === 'loading' ? (
    <Notice>Carregando…</Notice>
  ) : (
    <Notice type="error">
      Não foi possível carregar os produtos. Verifique sua conexão e recarregue a página.
    </Notice>
  );
}
