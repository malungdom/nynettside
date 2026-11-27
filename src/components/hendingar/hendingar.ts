import { getCollection, type CollectionEntry } from 'astro:content';

export type Hending = CollectionEntry<'hendingar'>;
// A notice: an article with "Vis i «Kvissleis skjer framover?»" ticked in the CMS
export type Oppslag = CollectionEntry<'artiklar'>;
// What the event card and list can show
export type Innslag = Hending | Oppslag;

// Calendar day as 'YYYY-MM-DD'. Dates in the front matter (date: 2026-07-08)
// are read as midnight UTC, so take the UTC day to get the date as written.
function eventDay(date: Date): string {
    return date.toISOString().slice(0, 10);
}

// Today's date in Norway when the site is built. The front page is static, so
// "upcoming" is decided at build time and updates on the next build.
export function buildDay(): string {
    return new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Oslo' }).format(new Date());
}

// All events, newest first.
export async function getHendingar(): Promise<Hending[]> {
    const hendingar = await getCollection('hendingar');
    return hendingar.sort((a, b) => b.data.date.getTime() - a.data.date.getTime());
}

// Events that start today or later, soonest first.
export async function getKomandeHendingar(): Promise<Hending[]> {
    const today = buildDay();
    const hendingar = await getHendingar();
    return hendingar.filter((hending) => eventDay(hending.data.date) >= today).reverse();
}

// All notices, newest first (by the article's date).
export async function getOppslag(): Promise<Oppslag[]> {
    const artiklar = await getCollection('artiklar', (artikkel) => artikkel.data.vis_framside === true);
    return artiklar.sort((a, b) => dateValue(b.data.date) - dateValue(a.data.date));
}

// Notices still on the front page: no stop date, or a stop date today or later.
export async function getAktiveOppslag(): Promise<Oppslag[]> {
    const today = buildDay();
    const oppslag = await getOppslag();
    return oppslag.filter(({ data }) => !(data.slutt_framside instanceof Date) || eventDay(data.slutt_framside) >= today);
}

// Events and notices together, newest first. For the /hendingar page.
export async function getAlleInnslag(): Promise<Innslag[]> {
    const [hendingar, oppslag] = await Promise.all([getHendingar(), getOppslag()]);
    return [...hendingar, ...oppslag].sort((a, b) => dateValue(b.data.date) - dateValue(a.data.date));
}

function dateValue(date: unknown): number {
    return date instanceof Date ? date.getTime() : -Infinity;
}

// Absolute link from a slug, whether or not it was written with a leading '/'
export function lenkje(slug: unknown): string {
    return '/' + String(slug ?? '').replace(/^\/+/, '');
}

// '8. juli', or '8. juli 2025' when the event isn't in the year of the build.
export function formatDate(date: Date): string {
    const sameYear = eventDay(date).slice(0, 4) === buildDay().slice(0, 4);
    return date.toLocaleDateString('nn-NO', {
        day: 'numeric',
        month: 'long',
        ...(sameYear ? {} : { year: 'numeric' }),
        timeZone: 'UTC',
    });
}
