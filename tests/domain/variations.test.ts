import { describe, expect, it } from 'vitest';
import {
  findVariation,
  isPurchasable,
  isTermAvailable,
  selectionFromQuery,
  selectionLabel,
  selectionToQuery,
  toggleTerm,
} from '@/domain/catalog/variations';
import { makeProduct, makeVariableProduct } from '../fixtures';

const product = makeVariableProduct();

describe('variações', () => {
  it('encontra a combinação escolhida ignorando maiúsculas', () => {
    expect(findVariation(product, { Cor: 'Azul', Tamanho: 'P' })?.id).toBe(10);
  });

  it('só oferece termos com alguma variação à venda', () => {
    expect(isTermAvailable(product, 'Tamanho', 'm', { Cor: 'azul' })).toBe(false);
    expect(isTermAvailable(product, 'Tamanho', 'm', { Cor: 'vermelho' })).toBe(true);
    expect(isTermAvailable(product, 'Cor', 'vermelho', { Tamanho: 'p' })).toBe(false);
  });

  it('considera indisponível o produto sem preço', () => {
    expect(isPurchasable(product)).toBe(true);
    expect(isPurchasable(makeProduct({ price: 0 }))).toBe(false);
  });

  it('desmarca o termo ao clicar de novo', () => {
    expect(toggleTerm({}, 'Cor', 'azul')).toEqual({ Cor: 'azul' });
    expect(toggleTerm({ Cor: 'azul' }, 'Cor', 'azul')).toEqual({ Cor: '' });
  });

  it('gera rótulo e ida e volta pela query string', () => {
    const selection = { Cor: 'azul', Tamanho: 'p' };
    expect(selectionLabel(product, selection)).toBe('Azul, P');
    const query = selectionToQuery(selection);
    expect(query).toBe('cor=azul&tamanho=p');
    expect(selectionFromQuery(product, new URLSearchParams(query))).toEqual(selection);
  });

  it('ignora termos desconhecidos na URL', () => {
    expect(selectionFromQuery(product, new URLSearchParams('cor=roxo&x=1'))).toEqual({});
  });
});
