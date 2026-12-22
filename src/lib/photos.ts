import type { ImageMetadata } from 'astro';

const files = import.meta.glob<{ default: ImageMetadata }>('/src/assets/images/*.{jpg,jpeg,png,webp,avif}', { eager: true });

/** Finds a photo by the project path the CMS stores ("src/assets/images/nigiri.jpg"). */
export const findPhoto = (src?: string | null) => (src ? files[`/${src.replace(/^\/+/, '')}`]?.default : undefined);
