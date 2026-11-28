// @ts-check
import preact from '@astrojs/preact';
import sitemap from '@astrojs/sitemap';
import { defineConfig } from 'astro/config';

/** Domínio público (ex.: https://www.brasileirice.com.br). Habilita canonical e sitemap. */
const site = process.env.SITE_URL || undefined;
/** Subpasta de publicação (ex.: /brasileirice-storefront/ no GitHub Pages). */
const base = process.env.BASE_PATH || '/';

const PRIVATE_PAGES = /\/(carrinho|checkout|minha-conta)\/$/;

export default defineConfig({
  site,
  base,
  trailingSlash: 'always',
  compressHTML: true,
  integrations: [
    preact(),
    ...(site ? [sitemap({ filter: (page) => !PRIVATE_PAGES.test(page) })] : []),
  ],
});
