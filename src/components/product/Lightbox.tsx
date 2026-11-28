import { useEffect } from 'preact/hooks';
import { Icon } from '@/components/ui/Icon';
import type { ProductImage } from '@/domain/catalog/types';

interface Props {
  images: ProductImage[];
  index: number;
  onChange: (index: number) => void;
  onClose: () => void;
}

export function Lightbox({ images, index, onChange, onClose }: Props) {
  const go = (next: number) => onChange((next + images.length) % images.length);

  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = '';
    };
  }, []);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
      if (event.key === 'ArrowLeft') go(index - 1);
      if (event.key === 'ArrowRight') go(index + 1);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  });

  return (
    <div
      class="lightbox is-open"
      role="dialog"
      aria-modal="true"
      aria-label="Galeria"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <span class="lb-count">
        {index + 1} / {images.length}
      </span>
      <button class="lb-close" type="button" aria-label="Fechar" onClick={onClose}>
        <Icon name="close" />
      </button>
      <button class="lb-prev" type="button" aria-label="Anterior" onClick={() => go(index - 1)}>
        <Icon name="chevronLeft" />
      </button>
      <img src={images[index]?.full} alt={images[index]?.alt ?? ''} />
      <button class="lb-next" type="button" aria-label="Próxima" onClick={() => go(index + 1)}>
        <Icon name="chevronRight" />
      </button>
    </div>
  );
}
