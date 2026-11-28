import { useEffect, useState } from 'preact/hooks';
import type { Review } from '@/domain/review/review';
import { reviewService } from '@/services';
import { Reviews } from './Reviews';

interface Props {
  slug: string;
  productName: string;
  /** HTML do catálogo, escrito pela loja. */
  descriptionHtml: string;
  rows: Array<[label: string, value: string]>;
}

type Tab = 'description' | 'details' | 'reviews';

export function ProductTabs({ slug, productName, descriptionHtml, rows }: Props) {
  const [active, setActive] = useState<Tab>('description');
  const [reviews, setReviews] = useState<Review[]>([]);
  useEffect(() => {
    void reviewService.list(slug).then(setReviews);
  }, [slug]);

  const tabs: Array<[Tab, string]> = [
    ['description', 'Descrição'],
    ['details', 'Informação adicional'],
    ['reviews', `Avaliações (${reviews.length})`],
  ];
  const panel = (tab: Tab, extra = '') => ({
    role: 'tabpanel' as const,
    class: `tabs__panel${extra}${active === tab ? ' is-active' : ''}`,
  });

  return (
    <div class="tabs">
      <div class="tabs__list" role="tablist">
        {tabs.map(([tab, label]) => (
          <button
            key={tab}
            type="button"
            role="tab"
            aria-selected={active === tab}
            class={active === tab ? 'is-active' : ''}
            onClick={() => setActive(tab)}
          >
            {label}
          </button>
        ))}
      </div>
      <div {...panel('description')}>
        <div
          class="description"
          dangerouslySetInnerHTML={{ __html: descriptionHtml || '<p>Sem descrição.</p>' }}
        />
      </div>
      <div {...panel('details')}>
        <table class="shop-attributes">
          <tbody>
            {rows.map(([label, value]) => (
              <tr key={label}>
                <th>{label}</th>
                <td>{value}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div {...panel('reviews', ' reviews')}>
        <Reviews
          productName={productName}
          reviews={reviews}
          onSubmit={async (review) => setReviews(await reviewService.add(slug, review))}
        />
      </div>
    </div>
  );
}
