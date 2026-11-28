import {
  findVariation,
  isPurchasable,
  isVariable,
  isVariationAvailable,
  selectionLabel,
} from '@/domain/catalog/variations';
import type { Product, Purchasable, Selection, Variation } from '@/domain/catalog/types';
import { roundMoney } from '@/lib/money';

export const MAX_QUANTITY = 99;

/**
 * Linha persistida do carrinho. Guarda apenas a referência ao produto:
 * preço, nome e imagem vêm sempre do catálogo, nunca do navegador.
 */
export interface CartLine {
  productId: number;
  variationId: number | null;
  selection: Selection;
  quantity: number;
}

/** Linha já cruzada com o catálogo, pronta para exibir. */
export interface CartItem extends CartLine {
  key: string;
  slug: string;
  name: string;
  variationLabel: string;
  unitPrice: number;
  lineTotal: number;
  maxQuantity: number;
  image: string;
}

export const lineKey = (line: Pick<CartLine, 'productId' | 'variationId'>) =>
  `${line.productId}:${line.variationId ?? 0}`;

export const maxQuantity = (variation: Variation | null | undefined) =>
  variation?.stock || MAX_QUANTITY;

const clamp = (value: number, max: number) => Math.max(0, Math.min(max, Math.trunc(value) || 0));

/** Retorna `null` quando o produto ou a combinação escolhida não podem ser comprados. */
export const addToLines = (
  lines: CartLine[],
  product: Purchasable,
  selection: Selection,
  quantity = 1,
): CartLine[] | null => {
  let variation: Variation | null = null;
  if (isVariable(product)) {
    const match = findVariation(product, selection);
    if (!match || !isVariationAvailable(match)) return null;
    variation = match;
  } else if (!isPurchasable(product)) {
    return null;
  }

  const added: CartLine = {
    productId: product.id,
    variationId: variation?.id ?? null,
    selection: { ...selection },
    quantity: clamp(quantity, maxQuantity(variation)),
  };
  if (!added.quantity) return null;

  const key = lineKey(added);
  if (!lines.some((line) => lineKey(line) === key)) return [...lines, added];
  return lines.map((line) =>
    lineKey(line) === key
      ? { ...line, quantity: clamp(line.quantity + added.quantity, maxQuantity(variation)) }
      : line,
  );
};

/** Quantidade zero remove a linha. */
export const setLineQuantity = (
  lines: CartLine[],
  key: string,
  quantity: number,
  max = MAX_QUANTITY,
): CartLine[] =>
  lines
    .map((line) => (lineKey(line) === key ? { ...line, quantity: clamp(quantity, max) } : line))
    .filter((line) => line.quantity > 0);

export const removeLine = (lines: CartLine[], key: string) =>
  lines.filter((line) => lineKey(line) !== key);

export const countItems = (lines: CartLine[]) =>
  lines.reduce((total, line) => total + line.quantity, 0);

/** Cruza as linhas com o catálogo, descartando o que não existe mais ou saiu de venda. */
export const resolveCart = (lines: CartLine[], products: Product[]): CartItem[] =>
  lines.flatMap((line) => {
    const product = products.find((p) => p.id === line.productId);
    if (!product) return [];
    const variation = product.variations.find((v) => v.id === line.variationId) ?? null;
    if (isVariable(product) ? !isVariationAvailable(variation) : !isPurchasable(product)) return [];

    const max = maxQuantity(variation);
    const quantity = clamp(line.quantity, max);
    const unitPrice = variation?.price ?? product.price;
    return [
      {
        ...line,
        quantity,
        key: lineKey(line),
        slug: product.slug,
        name: product.name,
        variationLabel: selectionLabel(product, line.selection),
        unitPrice,
        lineTotal: roundMoney(unitPrice * quantity),
        maxQuantity: max,
        image: product.images[0]?.thumb ?? '',
      },
    ];
  });

export const subtotal = (items: CartItem[]) =>
  roundMoney(items.reduce((total, item) => total + item.lineTotal, 0));

export const itemTitle = (item: Pick<CartItem, 'name' | 'variationLabel'>) =>
  item.variationLabel ? `${item.name} - ${item.variationLabel}` : item.name;

/** Valida dados vindos do armazenamento local, que podem estar corrompidos ou antigos. */
export const parseCartLines = (value: unknown): CartLine[] => {
  if (!Array.isArray(value)) return [];
  return value.filter((line): line is CartLine => {
    const candidate = line as Partial<CartLine> | null;
    return (
      !!candidate &&
      Number.isInteger(candidate.productId) &&
      (candidate.variationId === null || Number.isInteger(candidate.variationId)) &&
      typeof candidate.selection === 'object' &&
      candidate.selection !== null &&
      Number.isInteger(candidate.quantity) &&
      candidate.quantity! > 0
    );
  });
};
