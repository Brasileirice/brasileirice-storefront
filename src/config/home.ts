/** Conteúdo editorial da página inicial. */
import slideCaju from '@/assets/images/home/slide-caju.png';
import slideBlackAndWhite from '@/assets/images/home/slide-preto-e-branco.png';
import slideSummer from '@/assets/images/home/slide-verao.png';
import { routes } from '@/lib/routes';

export const HERO_SLIDES = [
  { image: slideBlackAndWhite, alt: 'banner preto e branco', href: routes.shop() },
  { image: slideCaju, alt: 'banner caju', href: routes.shop() },
  { image: slideSummer, alt: 'banner o verão começa antes da praia', href: routes.shop() },
];

/** Slugs dos produtos exibidos em "Novidades", na ordem. */
export const NEW_ARRIVALS = [
  'acucena-toile-de-jouy-copia',
  'calcinha-mana-listra-colorida-copia',
  'calcinha-margareth-croco',
  'calcinha-mana-listra-colorida',
] as const;
