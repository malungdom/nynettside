import { getCollection, type CollectionEntry } from 'astro:content';

// Shared by /arkiv and /arkiv/[id].

export type ArkivInnslag = CollectionEntry<'arkiv'>;

// Order and headings of the categories on /arkiv
export const kategoriar = [
    { key: 'arbeidsprogram', tittel: 'Arbeidsprogram' },
    { key: 'hending', tittel: 'Landsmøte, leirar og konferansar' },
    { key: 'kampanje', tittel: 'Kampanjar og aksjonar' },
    { key: 'mytar', tittel: 'Nynorsk myteknusar' },
    { key: 'tekst', tittel: 'Tekstar og kronikkar' },
    { key: 'soga', tittel: 'Organisasjonssoge' },
] as const;

export function kategoriTittel(key: unknown): string {
    return kategoriar.find((k) => k.key === key)?.tittel ?? 'Arkiv';
}

const tid = (date: unknown) => {
    const t = date ? new Date(date as string | number | Date).getTime() : NaN;
    return Number.isNaN(t) ? -Infinity : t;
};

// Newest first; same date: alphabetical by title
export async function getArkiv(): Promise<ArkivInnslag[]> {
    return (await getCollection('arkiv')).sort((a, b) =>
        tid(b.data.date) - tid(a.data.date) ||
        String(a.data.title).localeCompare(String(b.data.title), 'nn'));
}

// ---- The nynorsk.no news feed, grouped by month ----

export type Nyhende = CollectionEntry<'nyhende'>;
export type NyhendeMaanad = { aar: string; maanad: string; namn: string; saker: Nyhende[] };

// Months that have posts, oldest first; posts in each month newest first, as the old feed showed them
export async function getNyhendeMaanader(): Promise<NyhendeMaanad[]> {
    const saker = await getCollection('nyhende');
    const grupper = new Map<string, Nyhende[]>();
    for (const sak of saker) {
        const key = String(sak.data.date).slice(0, 7); // YYYY-MM
        if (!grupper.has(key)) grupper.set(key, []);
        grupper.get(key)!.push(sak);
    }
    return [...grupper.keys()].sort().map((key) => {
        const [aar, maanad] = key.split('-');
        const liste = grupper.get(key)!.sort((a, b) =>
            String(b.data.date).localeCompare(String(a.data.date)) || b.id.localeCompare(a.id));
        return { aar, maanad, namn: maanader[Number(maanad) - 1], saker: liste };
    });
}

// "26.3.06", as the old feed wrote it
export function gamalDato(date: unknown): string {
    const [y, m, d] = String(date).split('-');
    return `${Number(d)}.${Number(m)}.${y.slice(2)}`;
}

const maanader = ['januar', 'februar', 'mars', 'april', 'mai', 'juni', 'juli', 'august', 'september', 'oktober', 'november', 'desember'];

// Many old pages are dated only roughly: `datopresisjon: år` or `månad` in the
// frontmatter says how much of the date to show.
export function visDato(date: unknown, presisjon?: unknown): string {
    if (!date) return '';
    const d = new Date(date as string | number | Date);
    if (Number.isNaN(d.getTime())) return '';
    const aar = d.getUTCFullYear();
    if (presisjon === 'år') return String(aar);
    if (presisjon === 'månad') return `${maanader[d.getUTCMonth()]} ${aar}`;
    return `${d.getUTCDate()}. ${maanader[d.getUTCMonth()]} ${aar}`;
}
