/**
 * Catálogo em tempo de build. Quando houver back-end, é aqui que a leitura dos
 * arquivos de conteúdo dá lugar à chamada da API.
 */
import type { ImageMetadata } from 'astro';
import { getImage } from 'astro:assets';
import { getCollection, type CollectionEntry } from 'astro:content';
import type { Catalog, Category, Product, ProductImage } from '@/domain/catalog/types';

const THUMB_WIDTH = 300;
const THUMB_MAX_HEIGHT = 420;
const FULL_MAX_WIDTH = 1200;

const optimizeImage = async (src: ImageMetadata, alt: string): Promise<ProductImage> => {
  /* Recorte central em 300×420; fotos mais baixas que isso mantêm a própria altura. */
  const height = Math.min(THUMB_MAX_HEIGHT, src.height);
  const [thumb, full] = await Promise.all([
    getImage({ src, width: THUMB_WIDTH, height, fit: 'cover', format: 'webp' }),
    getImage({ src, width: Math.min(src.width, FULL_MAX_WIDTH), format: 'webp', quality: 'high' }),
  ]);
  return { thumb: thumb.src, full: full.src, alt };
};

const toProduct = async (
  { id: slug, data }: CollectionEntry<'products'>,
  categories: Category[],
): Promise<Product> => {
  for (const category of data.categories) {
    if (!categories.some((c) => c.slug === category)) {
      throw new Error(`Produto "${slug}" usa a categoria inexistente "${category}".`);
    }
  }
  const { images, ...product } = data;
  return {
    ...product,
    slug,
    images: await Promise.all(
      images.map(({ src, alt }) => optimizeImage(src, alt || product.name)),
    ),
  };
};

const readCatalog = async (): Promise<Catalog> => {
  const categories: Category[] = (await getCollection('categories'))
    .sort((a, b) => a.data.order - b.data.order)
    .map(({ id, data }) => ({ slug: id, name: data.name, showInMenu: data.showInMenu }));

  const entries = await getCollection('products');
  const products = await Promise.all(entries.map((entry) => toProduct(entry, categories)));

  const ids = new Set(products.map((p) => p.id));
  if (ids.size !== products.length) throw new Error('Há produtos com "id" repetido.');

  return { categories, products: products.sort((a, b) => b.releaseOrder - a.releaseOrder) };
};

let cached: Promise<Catalog> | undefined;

/** No build o catálogo é lido uma vez; em desenvolvimento, sempre que a página recarrega. */
export const getCatalog = (): Promise<Catalog> => {
  if (!import.meta.env.PROD) return readCatalog();
  return (cached ??= readCatalog());
};

export const getProductsBySlug = async (slugs: readonly string[]): Promise<Product[]> => {
  const { products } = await getCatalog();
  return slugs.map((slug) => {
    const product = products.find((p) => p.slug === slug);
    if (!product) throw new Error(`Produto em destaque não encontrado: "${slug}".`);
    return product;
  });
};
