import { useStore } from '@nanostores/preact';
import { useEffect, useRef, useState } from 'preact/hooks';
import { Icon } from '@/components/ui/Icon';
import { MIN_SUGGESTION_LENGTH, searchProducts } from '@/domain/catalog/search';
import { currentQuery } from '@/lib/dom';
import { formatMoney } from '@/lib/money';
import { routes } from '@/lib/routes';
import { normalizeText, splitMatch } from '@/lib/text';
import { $catalog } from '@/stores/catalog';

const MAX_RESULTS = 8;

const isTyping = (target: EventTarget | null) =>
  target instanceof HTMLElement &&
  (target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName));

/** Montado só com a busca aberta, para o catálogo ser baixado sob demanda. */
function SearchResults({ term }: { term: string }) {
  const state = useStore($catalog);

  if (state.status === 'loading') {
    return (
      <div class="search-grid" aria-busy="true">
        <span class="screen-reader-text">Carregando produtos…</span>
        {[0, 1, 2, 3].map((key) => (
          <div key={key} class="search-card is-skeleton" aria-hidden="true">
            <span class="search-card__img" />
            <span class="search-card__line" />
            <span class="search-card__line search-card__line--short" />
          </div>
        ))}
      </div>
    );
  }
  if (state.status === 'error') {
    return <p class="search-empty">A busca está indisponível no momento. Tente de novo.</p>;
  }

  const { products, categories } = state.catalog;
  const menu = categories.filter((category) => category.showInMenu);
  const chips = (
    <ul class="search-chips">
      {menu.map((category) => (
        <li key={category.slug}>
          <a href={routes.category(category.slug)}>{category.name}</a>
        </li>
      ))}
    </ul>
  );

  if (normalizeText(term).trim().length < MIN_SUGGESTION_LENGTH) {
    return (
      <section aria-labelledby="search-categories-title">
        <h3 id="search-categories-title" class="search-section-title">
          Navegue pelas categorias
        </h3>
        {chips}
      </section>
    );
  }

  const results = searchProducts(products, categories, term);
  if (!results.length) {
    return (
      <>
        <p class="search-empty" role="status">
          Nenhum produto encontrado para <strong>“{term.trim()}”</strong>. Confira a grafia ou
          navegue pelas categorias:
        </p>
        {chips}
      </>
    );
  }

  return (
    <section aria-labelledby="search-results-title">
      <h3 id="search-results-title" class="search-section-title" aria-live="polite">
        {results.length} {results.length === 1 ? 'produto encontrado' : 'produtos encontrados'}
      </h3>
      <ul class="search-grid">
        {results.slice(0, MAX_RESULTS).map((product) => {
          const [before, match, after] = splitMatch(product.name, term);
          return (
            <li key={product.id}>
              <a class="search-card" href={routes.product(product.slug)}>
                <img
                  class="search-card__img"
                  src={product.images[0]?.thumb}
                  alt=""
                  width="300"
                  height="420"
                  loading="lazy"
                />
                <span class="search-card__name">
                  {before}
                  {match && <mark>{match}</mark>}
                  {after}
                </span>
                {product.price > 0 && (
                  <span class="search-card__price">{formatMoney(product.price)}</span>
                )}
              </a>
            </li>
          );
        })}
      </ul>
      <a class="btn search-all" href={routes.search(term.trim())}>
        Ver todos os resultados
      </a>
    </section>
  );
}

/**
 * Busca em tela cheia. Qualquer elemento com `data-open-search` a abre (sem JavaScript,
 * o link leva à loja). Também abre com a tecla "/", fora de campos de texto.
 */
export function SearchOverlay() {
  const [open, setOpen] = useState(false);
  const [term, setTerm] = useState('');
  const panel = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const opener = useRef<HTMLElement | null>(null);

  useEffect(() => setTerm(currentQuery().get('s') ?? ''), []);

  useEffect(() => {
    const show = (from: HTMLElement | null) => {
      opener.current = from;
      setOpen(true);
    };
    const onClick = (event: MouseEvent) => {
      const trigger = (event.target as Element).closest<HTMLElement>('[data-open-search]');
      if (!trigger) return;
      event.preventDefault();
      show(trigger);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== '/' || event.ctrlKey || event.metaKey || isTyping(event.target)) return;
      event.preventDefault();
      show(document.activeElement as HTMLElement | null);
    };
    document.addEventListener('click', onClick);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('click', onClick);
      document.removeEventListener('keydown', onKey);
    };
  }, []);

  useEffect(() => {
    document.body.classList.toggle('search-open', open);
    if (open) {
      input.current?.focus();
      input.current?.select();
    } else {
      opener.current?.focus();
    }
  }, [open]);

  /* Esc fecha; Tab circula só dentro da busca enquanto ela está aberta. */
  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'Escape') {
      setOpen(false);
      return;
    }
    if (event.key !== 'Tab' || !panel.current) return;
    const focusable = panel.current.querySelectorAll<HTMLElement>('a[href], button, input');
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last?.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first?.focus();
    }
  };

  if (!open) return null;

  return (
    <div
      ref={panel}
      class="search-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="search-overlay-title"
      onKeyDown={onKeyDown}
    >
      <div class="container search-overlay__inner">
        <div class="search-overlay__top">
          <h2 id="search-overlay-title" class="search-section-title">
            O que você procura?
          </h2>
          <button
            type="button"
            class="search-overlay__close"
            aria-label="Fechar busca"
            onClick={() => setOpen(false)}
          >
            <Icon name="close" />
          </button>
        </div>
        <form class="search-overlay__form" action={routes.shop()} method="get" role="search">
          <Icon name="search" />
          <label class="screen-reader-text" for="search-overlay-input">
            Buscar produtos
          </label>
          <input
            ref={input}
            id="search-overlay-input"
            type="search"
            name="s"
            value={term}
            placeholder="Buscar tops, calcinhas, maiôs…"
            enterkeyhint="search"
            autocomplete="off"
            onInput={(event) => setTerm(event.currentTarget.value)}
          />
        </form>
        <SearchResults term={term} />
      </div>
    </div>
  );
}
