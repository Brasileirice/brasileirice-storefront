/** Opção escolhida por atributo, ex.: `{ Tamanho: 'm' }`. Valores são slugs de termos. */
export type Selection = Record<string, string>;

export interface Term {
  slug: string;
  name: string;
}

export interface Attribute {
  name: string;
  terms: Term[];
}

export interface Variation {
  id: number;
  /** Um valor vazio significa "qualquer termo deste atributo". */
  attributes: Selection;
  /** Preço 0 significa que a combinação ainda não está à venda. */
  price: number;
  inStock: boolean;
  /** `null` quando o estoque não é controlado. */
  stock: number | null;
}

export interface ProductImage {
  /** URL da miniatura (cartões, carrinho e busca). */
  thumb: string;
  /** URL da imagem grande (galeria). */
  full: string;
  alt: string;
}

export interface Product {
  id: number;
  slug: string;
  name: string;
  sku: string;
  price: number;
  /** Quanto maior, mais recente. */
  releaseOrder: number;
  categories: string[];
  images: ProductImage[];
  shortDescriptionHtml: string;
  descriptionHtml: string;
  attributes: Attribute[];
  variations: Variation[];
  details: Record<string, string>;
}

export interface Category {
  slug: string;
  name: string;
  showInMenu: boolean;
}

export interface Catalog {
  products: Product[];
  categories: Category[];
}

/** O mínimo necessário para decidir disponibilidade e adicionar ao carrinho. */
export type Purchasable = Pick<Product, 'id' | 'price' | 'attributes' | 'variations'>;

/** O mínimo necessário para exibir um cartão de produto. */
export type ProductSummary = Purchasable &
  Pick<Product, 'slug' | 'name' | 'sku' | 'releaseOrder' | 'categories' | 'images'>;
