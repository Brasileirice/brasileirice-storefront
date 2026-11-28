import { isTermAvailable, isTermSelected } from '@/domain/catalog/variations';
import type { Attribute, Purchasable, Selection } from '@/domain/catalog/types';

interface Props {
  product: Purchasable;
  attribute: Attribute;
  selection: Selection;
  onPick: (slug: string, available: boolean) => void;
  /** Alinhamento à esquerda e semântica de opção única (página do produto). */
  detailed?: boolean;
}

export function Swatches({ product, attribute, selection, onPick, detailed }: Props) {
  return (
    <div
      class={detailed ? 'swatches swatches--left' : 'swatches'}
      role={detailed ? 'radiogroup' : undefined}
      aria-label={detailed ? attribute.name : undefined}
    >
      {attribute.terms.map((term) => {
        const selected = isTermSelected(selection, attribute.name, term.slug);
        const available = isTermAvailable(product, attribute.name, term.slug, selection);
        const disabled = !available && !(detailed && selected);
        return (
          <button
            key={term.slug}
            type="button"
            class={`swatch${selected ? ' is-selected' : ''}${disabled ? ' is-disabled' : ''}`}
            role={detailed ? 'radio' : undefined}
            aria-checked={detailed ? selected : undefined}
            aria-disabled={!detailed && disabled ? true : undefined}
            title={term.name}
            onClick={() => onPick(term.slug, !disabled)}
          >
            {term.name}
          </button>
        );
      })}
    </div>
  );
}
