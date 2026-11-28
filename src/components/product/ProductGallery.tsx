import { useEffect, useState } from 'preact/hooks';
import { Icon } from '@/components/ui/Icon';
import type { ProductImage } from '@/domain/catalog/types';
import { Lightbox } from './Lightbox';

export function ProductGallery({ images }: { images: ProductImage[] }) {
  const [index, setIndex] = useState(0);
  const [shown, setShown] = useState(0);
  const [zoomOrigin, setZoomOrigin] = useState<string | null>(null);
  const [isOpen, setOpen] = useState(false);

  /* Esmaece antes de trocar a imagem principal. */
  useEffect(() => {
    if (index === shown) return;
    const timer = setTimeout(() => setShown(index), 120);
    return () => clearTimeout(timer);
  }, [index, shown]);

  const main = images[shown];
  if (!main) return <div class="gallery" />;

  return (
    <div class="gallery">
      <div
        class={zoomOrigin ? 'gallery__main is-zooming' : 'gallery__main'}
        onClick={() => setOpen(true)}
        onMouseMove={(event) => {
          if (!matchMedia('(hover: hover)').matches) return;
          const box = event.currentTarget.getBoundingClientRect();
          const x = ((event.clientX - box.left) / box.width) * 100;
          const y = ((event.clientY - box.top) / box.height) * 100;
          setZoomOrigin(`${x}% ${y}%`);
        }}
        onMouseLeave={() => setZoomOrigin(null)}
      >
        <button class="gallery__trigger" type="button" aria-label="Ver imagem em tela cheia">
          <Icon name="zoom" />
        </button>
        <img
          src={main.full}
          alt={main.alt}
          style={{
            opacity: index === shown ? 1 : 0.3,
            transformOrigin: zoomOrigin ?? 'center',
          }}
        />
      </div>
      {images.length > 1 && (
        <div class="gallery__thumbs">
          {images.map((image, i) => (
            <button
              key={image.full}
              type="button"
              class={i === index ? 'is-active' : ''}
              aria-label={`Imagem ${i + 1}`}
              onClick={() => setIndex(i)}
            >
              <img src={image.thumb} alt="" loading="lazy" />
            </button>
          ))}
        </div>
      )}
      {isOpen && (
        <Lightbox
          images={images}
          index={index}
          onChange={setIndex}
          onClose={() => setOpen(false)}
        />
      )}
    </div>
  );
}
