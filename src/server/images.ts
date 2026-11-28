import type { ImageMetadata } from 'astro';
import { getImage } from 'astro:assets';

/** Estilo `background-image` com a versão otimizada de uma imagem. */
export const backgroundImage = async (src: ImageMetadata) => {
  const image = await getImage({ src, format: 'webp' });
  return `background-image:url('${image.src}')`;
};
