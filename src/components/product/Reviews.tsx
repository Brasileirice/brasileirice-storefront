import { useState } from 'preact/hooks';
import { MAX_RATING, stars, type Review } from '@/domain/review/review';
import { formatDate } from '@/lib/date';
import { isValidEmail } from '@/lib/validation';

interface Props {
  productName: string;
  reviews: Review[];
  onSubmit: (review: {
    rating: number;
    text: string;
    author: string;
    email: string;
  }) => Promise<void>;
}

const EMPTY = { text: '', author: '', email: '' };

export function Reviews({ productName, reviews, onSubmit }: Props) {
  const [rating, setRating] = useState(0);
  const [fields, setFields] = useState(EMPTY);
  const [error, setError] = useState('');

  const bind = (key: keyof typeof EMPTY) => ({
    value: fields[key],
    onInput: (event: Event) => {
      const { value } = event.currentTarget as HTMLInputElement;
      setFields((current) => ({ ...current, [key]: value }));
    },
  });

  const submit = async (event: Event) => {
    event.preventDefault();
    const text = fields.text.trim();
    const author = fields.author.trim();
    const email = fields.email.trim();
    if (!rating) return setError('Por favor, selecione uma classificação.');
    if (!text || !author || !isValidEmail(email)) {
      return setError('Preencha a avaliação, o nome e um e-mail válido.');
    }
    await onSubmit({ rating, text, author, email });
    setRating(0);
    setFields(EMPTY);
    setError('');
  };

  return (
    <>
      <h3>Avaliações</h3>
      {reviews.length ? (
        reviews.map((review) => (
          <div class="review-item" key={review.createdAt}>
            <span class="stars-static">{stars(review.rating)}</span>
            <p>
              <strong>{review.author}</strong> – {formatDate(review.createdAt)}
            </p>
            <p>{review.text}</p>
          </div>
        ))
      ) : (
        <p>Não há avaliações ainda.</p>
      )}
      <p style="margin-top:20px">
        {reviews.length ? 'Adicionar uma avaliação' : `Seja o primeiro a avaliar “${productName}”`}
      </p>
      <form noValidate onSubmit={submit}>
        <div>
          <label>
            Sua avaliação <span class="required">*</span>
          </label>
          <div class="stars" role="radiogroup" aria-label="Sua avaliação">
            {Array.from({ length: MAX_RATING }, (_, index) => index + 1).map((value) => (
              <button
                key={value}
                type="button"
                role="radio"
                aria-checked={value === rating}
                class={value <= rating ? 'is-on' : ''}
                aria-label={`${value} estrela${value > 1 ? 's' : ''}`}
                onClick={() => setRating(value)}
              >
                ★
              </button>
            ))}
          </div>
        </div>
        <div class="field">
          <label for="review-text">
            Sua avaliação sobre o produto <span class="required">*</span>
          </label>
          <textarea id="review-text" required {...bind('text')} />
        </div>
        <div class="fields">
          <div class="field field--half">
            <label for="review-name">
              Nome <span class="required">*</span>
            </label>
            <input id="review-name" required {...bind('author')} />
          </div>
          <div class="field field--half">
            <label for="review-email">
              E-mail <span class="required">*</span>
            </label>
            <input id="review-email" type="email" required {...bind('email')} />
          </div>
        </div>
        {error && (
          <p class="product-notice is-visible" role="alert">
            {error}
          </p>
        )}
        <div>
          <button class="btn" type="submit">
            Enviar
          </button>
        </div>
      </form>
    </>
  );
}
