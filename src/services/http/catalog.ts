import type { Catalog } from '@/domain/catalog/types';
import type { CatalogService } from '../contracts';

/** Busca o catálogo uma única vez por página; uma falha permite tentar de novo. */
export const createHttpCatalogService = (url: string): CatalogService => {
  let request: Promise<Catalog> | undefined;
  return {
    getCatalog() {
      request ??= fetch(url)
        .then((response) => {
          if (!response.ok) throw new Error(`Falha ao carregar o catálogo (${response.status})`);
          return response.json() as Promise<Catalog>;
        })
        .catch((error: unknown) => {
          request = undefined;
          throw error;
        });
      return request;
    },
  };
};
