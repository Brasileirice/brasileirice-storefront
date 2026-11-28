import { atom, onMount } from 'nanostores';
import type { Catalog } from '@/domain/catalog/types';
import { catalogService } from '@/services';

export type CatalogState =
  { status: 'loading' } | { status: 'error' } | { status: 'ready'; catalog: Catalog };

export const $catalog = atom<CatalogState>({ status: 'loading' });

export const loadCatalog = async () => {
  try {
    $catalog.set({ status: 'ready', catalog: await catalogService.getCatalog() });
  } catch (error) {
    console.error(error);
    $catalog.set({ status: 'error' });
  }
};

/* Carregado só quando algum componente passa a precisar dele. */
onMount($catalog, () => {
  if ($catalog.get().status !== 'ready') void loadCatalog();
});
