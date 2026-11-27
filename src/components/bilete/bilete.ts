import type { ImageMetadata } from 'astro';

// The CMS saves uploads in src/assets/images and writes paths like
// '/src/assets/images/foto.png' into the content. That folder isn't served as
// is on the built site, so look the file up among the processed assets and use
// its real URL. Anything else (e.g. '/marentalar.jpg' from public/) is left alone.
const assets = import.meta.glob<{ default: ImageMetadata }>(
    '/src/assets/images/*.{png,jpg,jpeg,webp,gif,avif,svg,PNG,JPG,JPEG,WEBP}',
    { eager: true },
);

export function bileteUrl(path: unknown): string | undefined {
    if (typeof path !== 'string' || path.trim() === '') return undefined;
    const key = '/' + path.trim().replace(/^\/+/, '');
    return assets[key]?.default.src ?? path;
}
