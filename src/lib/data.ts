import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { parse } from 'yaml';

export type Lang = 'en' | 'ja';
export type Text = Record<Lang, string>;
export type Media =
  | { type: 'commons'; file: string; alt: Text }
  | { type: 'youtube'; id: string; channel: string; alt: Text };
export const WEIGHTS = { spread: 30, lasting: 25, known: 20, offshoots: 15, joinable: 10 } as const;
export type Field = keyof typeof WEIGHTS;
export type Scores = Record<Field, number> & { because: Text };
export interface Source { title: string; url: string }
export interface Meme {
  id: string; name: Text; original?: string; year: number; month?: number; countries: string[]; platform: string;
  kind: string; labels: string[]; summary: Text; origin: Text; usage: Text; sample?: string; note?: Text;
  media: Media[]; sources: Source[]; scores?: Scores; total: number;
  rank: number; of: number; overall: number; inCountry: Record<string, [place: number, of: number]>;
}
export interface Watch {
  id: string; name: Text; original?: string; countries: string[]; platform: string; kind: string; labels: string[];
  media?: Media[]; status: 'rising' | 'peaking' | 'fading'; firstSeen: string; checked: string; summary: Text; why: Text; sources: Source[];
}
/** `src` is our copy; until it is fetched, `remote` shows the file from Commons. */
export interface Credit { src: string | null; remote?: string; width: number; height: number; author: string; license: string; licenseUrl: string | null; page: string }

const data = join(process.cwd(), 'data');
const read = (p: string) => parse(readFileSync(join(data, p), 'utf8'));
const scores: Record<string, Scores> = existsSync(join(data, 'scores.yaml')) ? read('scores.yaml') : {};
const order: Record<string, string[]> = read('order.yaml') ?? {};
export const credits: Record<string, Credit> = existsSync(join(data, 'media.json')) ? JSON.parse(readFileSync(join(data, 'media.json'), 'utf8')) : {};

export const memes: Meme[] = readdirSync(join(data, 'memes')).filter((f) => f.endsWith('.yaml')).map((f) => {
  const id = f.slice(0, -5);
  const s = scores[id];
  return { media: [], ...read(`memes/${f}`), id, scores: s, total: s ? (Object.keys(WEIGHTS) as Field[]).reduce((t, k) => t + (s[k] / 5) * WEIGHTS[k], 0) : 0, rank: 0, of: 0, overall: 0, inCountry: {} };
});

const byScore = (a: Meme, b: Meme) => b.total - a.total || a.year - b.year || a.id.localeCompare(b.id);
/** Sorts by score. Equal scores share a place: 1, 2, 2, 4. */
export function ranked(list: Meme[]): { meme: Meme; place: number }[] {
  const sorted = [...list].sort(byScore);
  return sorted.map((meme) => ({ meme, place: sorted.findIndex((m) => m.total === meme.total) + 1 }));
}

export const overall = ranked(memes);
for (const { meme, place } of overall) meme.overall = place;

/** The country a meme is ranked under: the first one listed, where it took off first. */
export const home = (m: Meme) => m.countries[0];
export const countries = [...new Set(memes.map(home))].filter((c) => c !== 'INT').sort();
/** Before this year there is at most a meme or two per year, so they share one ranking, kept under year 0. */
export const FIRST_YEAR = 1990;
export const EARLY = 0;
export const bucket = (year: number) => (year < FIRST_YEAR ? EARLY : year);
export const years = [...new Set(memes.map((m) => bucket(m.year)))].sort((a, b) => b - a);
export const byYear = new Map<number, Meme[]>();
for (const y of years) {
  const own = order[y] ?? [];
  const auto = ranked(memes.filter((m) => bucket(m.year) === y));
  const first = own.map((id) => auto.find((r) => r.meme.id === id)!);
  const rest = auto.filter((r) => !own.includes(r.meme.id));
  first.forEach((r, i) => { r.meme.rank = i + 1; });
  rest.forEach((r) => { r.meme.rank = own.length + rest.findIndex((x) => x.meme.total === r.meme.total) + 1; });
  const list = [...first, ...rest].map((r) => r.meme);
  for (const m of list) m.of = list.length;
  byYear.set(y, list);
}
/** Each country's ranking, year by year, newest first. */
export const byCountry = new Map(countries.map((c) => {
  const ys = years.filter((y) => byYear.get(y)!.some((m) => home(m) === c));
  // Taken from the year's own ranking, so that an order set by hand counts here too.
  return [c, ys.map((year) => {
    const own = byYear.get(year)!.filter((m) => home(m) === c);
    return { year, rows: own.map((meme) => ({ meme, place: own.findIndex((m) => m.rank === meme.rank) + 1 })) };
  })] as const;
}));
for (const [c, list] of byCountry) for (const { rows } of list) for (const { meme, place } of rows) meme.inCountry[c] = [place, rows.length];
export const overridden = (y: number) => Boolean(order[y]?.length);
/** Everyone in first place: two or more when they share it. */
export const firsts = (rows: { meme: Meme; place: number }[]) => rows.filter((r) => r.place === 1).map((r) => r.meme);
export const yearRows = (y: number) => byYear.get(y)!.map((meme) => ({ meme, place: meme.rank }));
/** The picture that stands for an entry: a Commons file we have, else the first video. */
export const cover = (media: Media[] = []) => media.find((m) => m.type === 'commons' && credits[m.file]) ?? media.find((m) => m.type === 'youtube');
/** Empty between settling one year and starting the next. */
export const watch: { year: number; updated: string; items: Watch[] }[] = (existsSync(join(data, 'watch')) ? readdirSync(join(data, 'watch')) : []).filter((f) => f.endsWith('.yaml')).sort().reverse()
  .map((f) => ({ year: Number(f.slice(0, 4)), ...read(`watch/${f}`) }));

export const flagCodes = [...new Set([...memes.flatMap((m) => m.countries), ...watch.flatMap((w) => w.items.flatMap((i) => i.countries))])].filter((c) => c !== 'INT');

/** False when a meme has neither a picture nor words of its own, so a tile could only repeat its name. */
export const hasPicture = (m: Meme) => Boolean(m.sample) || m.media.some((x) => x.type === 'youtube' || credits[x.file]);
