// Turns a project-root image path from /content (for example "assets/photos/group-photo.png")
// into Astro image metadata, so <Image>/<Picture> can optimise it. Missing files return undefined
// and the UI hides the image.
import type { ImageMetadata } from 'astro';

const files = import.meta.glob<{ default: ImageMetadata }>(
  ['/src/assets/**/*.{jpg,jpeg,png,webp,avif,gif}', '/assets/**/*.{jpg,jpeg,png,webp,avif,gif}'],
  { eager: true },
);

export function img(path: string | undefined): ImageMetadata | undefined {
  if (!path) return undefined;
  const key = '/' + path.replace(/^\.?\//, '');
  return files[key]?.default;
}

/** Same as img(), but throws: for images the page cannot do without. */
export function requireImg(path: string): ImageMetadata {
  const meta = img(path);
  if (!meta) throw new Error(`Image not found: ${path}`);
  return meta;
}
