export interface Review {
  rating: number;
  author: string;
  text: string;
  /** Data ISO 8601. */
  createdAt: string;
}

export type NewReview = Omit<Review, 'createdAt'> & { email: string };

export const MAX_RATING = 5;

export const stars = (rating: number) => {
  const filled = Math.max(0, Math.min(MAX_RATING, Math.trunc(rating)));
  return '★'.repeat(filled) + '☆'.repeat(MAX_RATING - filled);
};
