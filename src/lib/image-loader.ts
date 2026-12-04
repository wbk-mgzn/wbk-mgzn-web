import type { ImageLoaderProps } from 'next/image';

export default function editorialImage({ src, width }: ImageLoaderProps) {
  return `${src}?w=${width}`;
}
