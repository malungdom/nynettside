import type { ImageMetadata } from 'astro';
import { getImage } from 'astro:assets';

// The CMS saves uploads in src/assets/images and writes paths like
// '/src/assets/images/foto.png' into the content. That folder isn't served as
// is on the built site, so look the file up among the processed assets.
// Those images are resized at build time (WebP, no wider than `maksBreidd`),
// so a camera photo uploaded through the CMS doesn't reach visitors at full size.
// Anything else (e.g. '/marentalar.jpg' from public/) is returned as it is.
// Subfolders (e.g. lokallaglogoar/) are included.
const assets = import.meta.glob<{ default: ImageMetadata }>(
    '/src/assets/images/**/*.{png,jpg,jpeg,webp,gif,avif,svg,PNG,JPG,JPEG,WEBP}',
    { eager: true },
);

// 1200px: event and article images are shown at most about 900px wide
export async function bileteUrl(path: unknown, maksBreidd = 1200): Promise<string | undefined> {
    if (typeof path !== 'string' || path.trim() === '') return undefined;
    const key = '/' + path.trim().replace(/^\/+/, '');
    const meta = assets[key]?.default;
    if (!meta) return path;
    // SVG and GIF are passed through untouched
    if (meta.format === 'svg' || meta.format === 'gif') return meta.src;
    const bilete = await getImage({ src: meta, width: Math.min(meta.width, maksBreidd), format: 'webp', quality: 80 });
    return bilete.src;
}
