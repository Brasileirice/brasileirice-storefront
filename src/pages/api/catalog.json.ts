/**
 * Catálogo consumido pelo carrinho e pela busca. É gerado como arquivo estático e tem
 * o formato que a API do back-end deve devolver (tipo `Catalog`).
 */
import type { APIRoute } from 'astro';
import { getCatalog } from '@/server/catalog';

export const GET: APIRoute = async () => Response.json(await getCatalog());
