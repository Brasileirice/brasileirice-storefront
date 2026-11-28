import type { Review } from '@/domain/review/review';
import type { ReviewService } from '../contracts';
import type { KeyValueStore } from '../storage';

/** Avaliações visíveis apenas para quem as escreveu, até existir back-end. */
export const createLocalReviewService = (store: KeyValueStore): ReviewService => {
  const list = (slug: string) => store.get<Review[]>(`reviews:${slug}`, []);
  return {
    async list(slug) {
      return list(slug);
    },
    async add(slug, { rating, author, text }) {
      const review: Review = { rating, author, text, createdAt: new Date().toISOString() };
      const reviews = [...list(slug), review];
      store.set(`reviews:${slug}`, reviews);
      return reviews;
    },
  };
};
