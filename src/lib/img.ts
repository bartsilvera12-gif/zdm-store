import type { ImageLoaderProps } from "next/image";

export const isUnsplash = (src: string) => src.startsWith("https://images.unsplash.com/");

/**
 * Las fotos de Unsplash se piden directo a su CDN ya redimensionadas (sin pasar por el
 * optimizador de Next): un salto de red menos y sin recodificar en el servidor.
 */
export function unsplashLoader({ src, width, quality }: ImageLoaderProps) {
  const u = new URL(src);
  // Tope de 2400 px: en pantallas de alta densidad evita descargar fotos enormes sin ganancia visible.
  u.searchParams.set("w", String(Math.min(width, 2400)));
  u.searchParams.set("q", String(quality ?? 70));
  u.searchParams.set("auto", "format");
  u.searchParams.set("fit", "crop");
  return u.toString();
}

/** Props de carga para next/image según el origen de la foto. */
export const loaderFor = (src: string) =>
  isUnsplash(src) ? { loader: unsplashLoader } : src.startsWith("/") ? {} : { unoptimized: true };
