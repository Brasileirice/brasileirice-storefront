import { useEffect, useState } from 'preact/hooks';
import { ProductGrid } from '@/components/product/ProductGrid';
import {
  paginate,
  parseSortKey,
  resultCountLabel,
  SORT_OPTIONS,
  sortProducts,
} from '@/domain/catalog/listing';
import { searchProducts } from '@/domain/catalog/search';
import type { Category, ProductSummary } from '@/domain/catalog/types';
import { currentQuery } from '@/lib/dom';
import { routes } from '@/lib/routes';

interface Props {
  /** Produtos já filtrados pela categoria da página. */
  products: ProductSummary[];
  categories: Category[];
  /** Ausente na página geral da loja. */
  category?: Category;
  bannerStyle: string;
}

/**
 * Banner, ordenação, busca e paginação. O HTML do build mostra a primeira página sem
 * filtros; os parâmetros `s`, `orderby` e `pagina` são aplicados no navegador.
 */
export function ShopListing({ products, categories, category, bannerStyle }: Props) {
  const [query, setQuery] = useState(() => new URLSearchParams());
  useEffect(() => setQuery(currentQuery()), []);

  const term = (query.get('s') ?? '').trim();
  const orderby = parseSortKey(query.get('orderby'));
  const sorted = sortProducts(searchProducts(products, categories, term), orderby);
  const page = paginate(sorted, Number(query.get('pagina') ?? 1));

  const title = term ? `Resultados da pesquisa: “${term}”` : (category?.name ?? 'Loja');
  useEffect(() => {
    if (term) document.title = `${title} - Brasileirice`;
  }, [term, title]);

  const path = category ? routes.category(category.slug) : routes.shop();
  const link = (changes: Record<string, string | null>) => {
    const next = new URLSearchParams(query);
    for (const [key, value] of Object.entries(changes)) {
      if (value === null) next.delete(key);
      else next.set(key, value);
    }
    const search = next.toString();
    return search ? `${path}?${search}` : path;
  };
  const pageLink = (number: number) => link({ pagina: number === 1 ? null : String(number) });

  return (
    <>
      <section class="page-banner" style={bannerStyle}>
        <h1>{title}</h1>
        <nav class="breadcrumbs" aria-label="Trilha">
          <a href={routes.home()}>Início</a>
          <span class="sep">»</span>
          {category || term ? (
            <>
              <a href={routes.shop()}>Loja</a>
              <span class="sep">»</span>
              <span>{title}</span>
            </>
          ) : (
            <span>Loja</span>
          )}
        </nav>
      </section>
      <div class="container shop">
        {page.total === 0 ? (
          <div class="empty-state">Nenhum produto foi encontrado para sua seleção.</div>
        ) : (
          <>
            <div class="shop-toolbar">
              <p class="result-count">{resultCountLabel(page)}</p>
              <label class="screen-reader-text" for="orderby">
                Pedido da loja
              </label>
              <select
                class="orderby"
                id="orderby"
                value={orderby}
                onChange={(event) => {
                  location.href = link({ orderby: event.currentTarget.value, pagina: null });
                }}
              >
                {SORT_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
            <ProductGrid products={page.items} />
          </>
        )}
        {page.pageCount > 1 && (
          <nav class="pagination" aria-label="Paginação de produtos">
            {page.page > 1 && (
              <a href={pageLink(page.page - 1)} aria-label="Página anterior">
                ←
              </a>
            )}
            {Array.from({ length: page.pageCount }, (_, index) => index + 1).map((number) =>
              number === page.page ? (
                <span key={number} class="current" aria-current="page">
                  {number}
                </span>
              ) : (
                <a key={number} href={pageLink(number)}>
                  {number}
                </a>
              ),
            )}
            {page.page < page.pageCount && (
              <a href={pageLink(page.page + 1)} aria-label="Próxima página">
                →
              </a>
            )}
          </nav>
        )}
      </div>
    </>
  );
}
