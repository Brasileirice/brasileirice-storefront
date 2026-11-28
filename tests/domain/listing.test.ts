import { describe, expect, it } from 'vitest';
import { paginate, parseSortKey, resultCountLabel, sortProducts } from '@/domain/catalog/listing';
import { searchProducts } from '@/domain/catalog/search';
import { splitMatch } from '@/lib/text';
import { makeProduct } from '../fixtures';

const products = [
  makeProduct({ id: 1, name: 'Maiô Azul', price: 200, releaseOrder: 1, categories: ['maios'] }),
  makeProduct({ id: 2, name: 'Calcinha Lisa', price: 90, releaseOrder: 3, sku: 'ABC9' }),
  makeProduct({ id: 3, name: 'Top Faixa', price: 120, releaseOrder: 2 }),
];
const categories = [{ slug: 'maios', name: 'Maiôs', showInMenu: true }];
const names = (list: typeof products) => list.map((p) => p.name);

describe('vitrine', () => {
  it('ordena por nome, preço e novidade', () => {
    expect(names(sortProducts(products, 'menu_order'))[0]).toBe('Calcinha Lisa');
    expect(names(sortProducts(products, 'price-desc'))[0]).toBe('Maiô Azul');
    expect(names(sortProducts(products, 'date'))[0]).toBe('Calcinha Lisa');
    expect(parseSortKey('inválido')).toBe('menu_order');
  });

  it('pagina e descreve os resultados', () => {
    const page = paginate(products, 99, 2);
    expect(page.page).toBe(2);
    expect(page.items).toHaveLength(1);
    expect(resultCountLabel(page)).toBe('Exibindo 3–3 de 3 resultados');
    expect(resultCountLabel(paginate(products, 1))).toBe('Exibindo todos os 3 resultados');
    expect(resultCountLabel(paginate([], 1))).toBe('');
  });

  it('busca sem acento por nome, categoria e SKU', () => {
    expect(names(searchProducts(products, categories, 'maio'))).toEqual(['Maiô Azul']);
    expect(names(searchProducts(products, categories, 'abc9'))).toEqual(['Calcinha Lisa']);
    expect(searchProducts(products, categories, '  ')).toHaveLength(3);
  });

  it('separa o trecho encontrado preservando a acentuação', () => {
    expect(splitMatch('Maiô Azul', 'maio')).toEqual(['', 'Maiô', ' Azul']);
    expect(splitMatch('Maiô', 'xyz')).toEqual(['Maiô', '', '']);
  });
});
