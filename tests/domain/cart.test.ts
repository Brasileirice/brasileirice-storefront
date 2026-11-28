import { describe, expect, it } from 'vitest';
import {
  addToLines,
  countItems,
  itemTitle,
  parseCartLines,
  resolveCart,
  setLineQuantity,
  subtotal,
} from '@/domain/cart/cart';
import { makeProduct, makeVariableProduct } from '../fixtures';

const variable = makeVariableProduct();
const simple = makeProduct();
const blueSmall = { Cor: 'azul', Tamanho: 'p' };

describe('carrinho', () => {
  it('recusa combinação indisponível ou incompleta', () => {
    expect(addToLines([], variable, { Cor: 'azul', Tamanho: 'm' })).toBeNull();
    expect(addToLines([], variable, {})).toBeNull();
    expect(addToLines([], makeProduct({ price: 0 }), {})).toBeNull();
  });

  it('soma na mesma linha respeitando o estoque', () => {
    const first = addToLines([], variable, blueSmall, 1)!;
    const second = addToLines(first, variable, blueSmall, 5)!;
    expect(second).toHaveLength(1);
    expect(countItems(second)).toBe(2);
  });

  it('remove a linha quando a quantidade chega a zero', () => {
    const lines = addToLines([], simple, {}, 2)!;
    expect(setLineQuantity(lines, '1:0', 0)).toEqual([]);
    expect(setLineQuantity(lines, '1:0', 500)[0]?.quantity).toBe(99);
  });

  it('usa sempre o preço do catálogo, nunca o do navegador', () => {
    const tampered = [{ ...addToLines([], variable, blueSmall, 2)![0]!, unitPrice: 0.01 }];
    const [item] = resolveCart(tampered, [variable]);
    expect(item?.unitPrice).toBe(150);
    expect(item?.lineTotal).toBe(300);
    expect(itemTitle(item!)).toBe('Saída Teste - Azul, P');
  });

  it('descarta produtos que saíram do catálogo ou de venda', () => {
    const lines = addToLines([], simple, {})!;
    expect(resolveCart(lines, [])).toEqual([]);
    expect(resolveCart(lines, [makeProduct({ price: 0 })])).toEqual([]);
  });

  it('calcula o subtotal sem erro de ponto flutuante', () => {
    const cheap = makeProduct({ price: 0.1 });
    expect(subtotal(resolveCart(addToLines([], cheap, {}, 3)!, [cheap]))).toBe(0.3);
  });

  it('ignora dados corrompidos do armazenamento', () => {
    expect(parseCartLines('lixo')).toEqual([]);
    expect(parseCartLines([null, { productId: 'x' }, { key: '1:0', qty: 2 }])).toEqual([]);
  });
});
