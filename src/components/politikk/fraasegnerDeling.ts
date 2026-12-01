import { getCollection, type CollectionEntry } from 'astro:content';
import { buildDay } from '@components/hendingar/hendingar';

// Statements expire after five years: the ones still in force are on /politikk,
// the older ones on /arkiv. Split by the date the site is built.

export type Fraasegn = CollectionEntry<'fraasegner'>;

// YYYY-MM-DD in Norwegian time. Dates saved by the CMS can carry a time zone
// ('2025-11-09T00:00:00+01:00'), which toISOString() would turn into the day before.
export function dagAv(date: unknown): string {
    const d = date ? new Date(date as string | number | Date) : null;
    if (!d || Number.isNaN(d.getTime())) return '';
    return new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Oslo' }).format(d);
}

// Both lists newest first; same date: alphabetical by title. No date: counted as old, last.
export async function getFraasegnerDelt(): Promise<{ nyare: Fraasegn[]; eldre: Fraasegn[] }> {
    const alle = (await getCollection('fraasegner')).sort((a, b) =>
        (dagAv(b.data.date) || '0').localeCompare(dagAv(a.data.date) || '0') ||
        String(a.data.title).localeCompare(String(b.data.title), 'nn'));
    const today = buildDay();
    const cutoff = `${Number(today.slice(0, 4)) - 5}${today.slice(4)}`; // same day, five years back
    return {
        nyare: alle.filter((f) => dagAv(f.data.date) >= cutoff),
        eldre: alle.filter((f) => dagAv(f.data.date) < cutoff),
    };
}
