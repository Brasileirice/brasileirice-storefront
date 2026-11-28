import { normalizeText } from '@/lib/text';
import type { Attribute, Purchasable, Selection, Variation } from './types';

const sameTerm = (a: string | undefined, b: string | undefined) =>
  normalizeText(a) === normalizeText(b);

export const isVariable = (product: Purchasable) => product.variations.length > 0;

/** Atributos que o cliente precisa escolher antes de comprar. */
export const variationAttributes = (product: Purchasable): Attribute[] =>
  isVariable(product) ? product.attributes : [];

export const isVariationAvailable = (variation: Variation | null | undefined) =>
  !!variation && variation.inStock && variation.price > 0;

export const isPurchasable = (product: Purchasable) =>
  isVariable(product) ? product.variations.some(isVariationAvailable) : product.price > 0;

export const isSelectionComplete = (product: Purchasable, selection: Selection) =>
  variationAttributes(product).every((attribute) => !!selection[attribute.name]);

export const findVariation = (product: Purchasable, selection: Selection): Variation | undefined =>
  product.variations.find((variation) =>
    Object.entries(variation.attributes).every(
      ([name, term]) => !term || sameTerm(selection[name], term),
    ),
  );

/** Um termo está disponível se existir variação à venda compatível com o restante da seleção. */
export const isTermAvailable = (
  product: Purchasable,
  attributeName: string,
  termSlug: string,
  selection: Selection,
) =>
  product.variations.some(
    (variation) =>
      isVariationAvailable(variation) &&
      sameTerm(variation.attributes[attributeName], termSlug) &&
      Object.entries(selection).every(
        ([name, term]) =>
          name === attributeName || !term || sameTerm(variation.attributes[name], term),
      ),
  );

/** Marca o termo; clicar no termo já marcado desmarca. */
export const toggleTerm = (selection: Selection, name: string, slug: string): Selection => ({
  ...selection,
  [name]: sameTerm(selection[name], slug) ? '' : slug,
});

export const isTermSelected = (selection: Selection, name: string, slug: string) =>
  sameTerm(selection[name], slug);

/** Texto legível da seleção, ex.: "Azul, P". */
export const selectionLabel = (product: Purchasable, selection: Selection) =>
  Object.entries(selection)
    .filter(([, slug]) => slug)
    .map(([name, slug]) => {
      const attribute = product.attributes.find((a) => a.name === name);
      const term = attribute?.terms.find((t) => sameTerm(t.slug, slug));
      return term ? term.name : slug.toUpperCase();
    })
    .join(', ');

/** Converte a seleção em query string (`tamanho=m&cor=azul`). */
export const selectionToQuery = (selection: Selection) =>
  new URLSearchParams(
    Object.entries(selection)
      .filter(([, slug]) => slug)
      .map(([name, slug]) => [name.toLowerCase(), slug]),
  ).toString();

/** Lê da query string apenas os atributos e termos que existem no produto. */
export const selectionFromQuery = (product: Purchasable, query: URLSearchParams): Selection => {
  const selection: Selection = {};
  for (const attribute of variationAttributes(product)) {
    const value = query.get(attribute.name.toLowerCase());
    const term = value ? attribute.terms.find((t) => sameTerm(t.slug, value)) : undefined;
    if (term) selection[attribute.name] = term.slug;
  }
  return selection;
};
