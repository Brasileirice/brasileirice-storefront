import { atom } from 'nanostores';

export const $drawerOpen = atom(false);

/** `id` muda a cada aviso, para a animação reiniciar mesmo com texto repetido. */
export const $cartNotice = atom<{ id: number; text: string } | null>(null);

export const openDrawer = () => $drawerOpen.set(true);
export const closeDrawer = () => $drawerOpen.set(false);

let noticeId = 0;
export const announceAddedToCart = () => {
  $cartNotice.set({ id: ++noticeId, text: 'Adicionado ao carrinho' });
  openDrawer();
};
