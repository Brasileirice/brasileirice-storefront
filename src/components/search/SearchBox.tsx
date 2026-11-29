import { useStore } from '@nanostores/preact';
import { useEffect, useRef, useState } from 'preact/hooks';
import { Icon } from '@/components/ui/Icon';
import { MIN_SUGGESTION_LENGTH, searchProducts } from '@/domain/catalog/search';
import { currentQuery } from '@/lib/dom';
import { formatMoney } from '@/lib/money';
import { routes } from '@/lib/routes';
import { normalizeText, splitMatch } from '@/lib/text';
import { $catalog } from '@/stores/catalog';

const MAX_SUGGESTIONS = 6;

/** Montado só quando há o que sugerir, para o catálogo ser baixado sob demanda. */
function Suggestions({ term, active }: { term: string; active: number }) {
  const state = useStore($catalog);
  if (state.status === 'loading') {
    /* Linhas no formato das sugestões enquanto o catálogo chega. */
    return (
      <div class="s-skeleton" aria-busy="true">
        <span class="screen-reader-text">Buscando…</span>
        {[0, 1, 2].map((row) => (
          <div key={row} class="s-skeleton__row" aria-hidden="true">
            <span class="s-skeleton__thumb" />
            <span class="s-skeleton__line" />
            <span class="s-skeleton__price" />
          </div>
        ))}
      </div>
    );
  }
  if (state.status !== 'ready') {
    return <div class="s-empty">Busca indisponível no momento</div>;
  }

  const { products, categories } = state.catalog;
  const results = searchProducts(products, categories, term).slice(0, MAX_SUGGESTIONS);
  if (!results.length) return <div class="s-empty">Nenhum resultado encontrado</div>;

  return (
    <>
      {results.map((product, index) => {
        const [before, match, after] = splitMatch(product.name, term);
        return (
          <a
            key={product.id}
            href={routes.product(product.slug)}
            role="option"
            aria-selected={index === active}
            class={index === active ? 'is-active' : ''}
          >
            <img src={product.images[0]?.thumb} alt="" />
            <span>
              {before}
              {match && <mark>{match}</mark>}
              {after}
            </span>
            <span class="s-price">{product.price > 0 && formatMoney(product.price)}</span>
          </a>
        );
      })}
      <a class={active === results.length ? 's-all is-active' : 's-all'} href={routes.search(term)}>
        Ver todos os resultados
      </a>
    </>
  );
}

/** Busca com sugestões. Sem JavaScript, o formulário ainda leva à loja. */
export function SearchBox({ id }: { id: string }) {
  const [term, setTerm] = useState('');
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const box = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const showList = open && normalizeText(term).trim().length >= MIN_SUGGESTION_LENGTH;

  useEffect(() => setTerm(currentQuery().get('s') ?? ''), []);

  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (!box.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, []);

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'Escape') setOpen(false);
    const links = list.current?.querySelectorAll('a') ?? [];
    if (!showList || !links.length) return;
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      const step = event.key === 'ArrowDown' ? 1 : -1;
      setActive((current) =>
        current < 0 && step < 0 ? links.length - 1 : (current + step + links.length) % links.length,
      );
    } else if (event.key === 'Enter' && active >= 0 && links[active]) {
      event.preventDefault();
      location.href = links[active].href;
    }
  };

  const show = () => {
    setOpen(true);
    setActive(-1);
  };

  return (
    <div class="search" role="search" ref={box}>
      <form action={routes.shop()} method="get" autocomplete="off">
        <label class="screen-reader-text" for={id}>
          Pesquisar produtos
        </label>
        <input
          id={id}
          type="search"
          name="s"
          placeholder="Buscar tops, calcinhas, maiôs…"
          enterkeyhint="search"
          value={term}
          onInput={(event) => {
            setTerm(event.currentTarget.value);
            show();
          }}
          onFocus={show}
          onKeyDown={onKeyDown}
        />
        <button type="submit" aria-label="Pesquisar">
          <Icon name="search" />
        </button>
      </form>
      <div
        ref={list}
        class={showList ? 'search-suggestions is-open' : 'search-suggestions'}
        role="listbox"
      >
        {showList && <Suggestions term={term} active={active} />}
      </div>
    </div>
  );
}
