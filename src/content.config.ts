/** Esquemas do conteúdo. Um dado inválido interrompe o build com a mensagem do erro. */
import { defineCollection } from 'astro:content';
import { file, glob } from 'astro/loaders';
import { z } from 'astro/zod';

const price = z.number().nonnegative();

const products = defineCollection({
  /* O nome do arquivo é o slug do produto. */
  loader: glob({ pattern: '*.json', base: './src/content/products' }),
  schema: ({ image }) =>
    z
      .strictObject({
        id: z.int().positive(),
        name: z.string().min(1),
        sku: z.string(),
        price,
        releaseOrder: z.int(),
        categories: z.array(z.string()).min(1),
        images: z.array(z.strictObject({ src: image(), alt: z.string() })),
        shortDescriptionHtml: z.string(),
        descriptionHtml: z.string(),
        attributes: z.array(
          z.strictObject({
            name: z.string().min(1),
            terms: z.array(z.strictObject({ slug: z.string().min(1), name: z.string().min(1) })),
          }),
        ),
        variations: z.array(
          z.strictObject({
            id: z.int().positive(),
            attributes: z.record(z.string(), z.string()),
            price,
            inStock: z.boolean(),
            stock: z.int().nonnegative().nullable(),
          }),
        ),
        details: z.record(z.string(), z.string()),
      })
      .superRefine((product, context) => {
        for (const variation of product.variations) {
          for (const [name, slug] of Object.entries(variation.attributes)) {
            const attribute = product.attributes.find((a) => a.name === name);
            if (!attribute || (slug && !attribute.terms.some((t) => t.slug === slug))) {
              context.addIssue({
                code: 'custom',
                message: `Variação ${variation.id}: "${name}: ${slug}" não existe nos atributos.`,
              });
            }
          }
        }
      }),
});

const categories = defineCollection({
  loader: file('./src/content/categories.json'),
  schema: z.object({ name: z.string().min(1), order: z.int(), showInMenu: z.boolean() }),
});

const policies = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/policies' }),
  schema: z.strictObject({
    /** Nome no menu e no título da aba. */
    title: z.string().min(1),
    /** Título exibido na página. */
    heading: z.string().min(1),
    order: z.int(),
  }),
});

export const collections = { products, categories, policies };
