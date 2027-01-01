import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { parse } from 'yaml';

export type Lang = 'en' | 'ja';
export type Text = Record<Lang, string>;
export type Media =
  | { type: 'commons'; file: string; alt: Text }
  | { type: 'youtube'; id: string; channel: string; alt: Text };
export interface Scores { reach: number; press: number; lasting: number; offshoots: number }
export interface Source { title: string; url: string }
export interface Meme {
  id: string; name: Text; original?: string; year: number; month?: number; countries: string[]; platform: string;
  kind: string; labels: string[]; summary: Text; origin: Text; usage: Text; sample?: string; note?: Text;
  media: Media[]; sources: Source[]; scores?: Scores; total: number; rank: number; of: number;
}
export interface Watch {
  id: string; name: Text; original?: string; countries: string[]; platform: string; kind: string; labels: string[];
  status: 'rising' | 'peaking' | 'fading'; firstSeen: string; checked: string; summary: Text; why: Text; sources: Source[];
}
export interface Credit { src: string; width: number; height: number; author: string; license: string; licenseUrl: string | null; page: string }

const data = join(process.cwd(), 'data');
const read = (p: string) => parse(readFileSync(join(data, p), 'utf8'));
const scores: Record<string, Scores> = existsSync(join(data, 'scores.yaml')) ? read('scores.yaml') : {};
const order: Record<string, string[]> = read('order.yaml') ?? {};
export const credits: Record<string, Credit> = existsSync(join(data, 'media.json')) ? JSON.parse(readFileSync(join(data, 'media.json'), 'utf8')) : {};

export const memes: Meme[] = readdirSync(join(data, 'memes')).filter((f) => f.endsWith('.yaml')).map((f) => {
  const id = f.slice(0, -5);
  const s = scores[id];
  return { media: [], ...read(`memes/${f}`), id, scores: s, total: s ? s.reach + s.press + s.lasting + s.offshoots : 0, rank: 0, of: 0 };
});

export const years = [...new Set(memes.map((m) => m.year))].sort((a, b) => b - a);
export const byYear = new Map<number, Meme[]>();
for (const y of years) {
  const own = order[y] ?? [];
  const place = (m: Meme) => { const i = own.indexOf(m.id); return i < 0 ? Infinity : i; };
  const list = memes.filter((m) => m.year === y).sort((a, b) =>
    (place(a) === place(b) ? 0 : place(a) - place(b)) || b.total - a.total ||
    (b.scores?.reach ?? 0) - (a.scores?.reach ?? 0) || (b.scores?.lasting ?? 0) - (a.scores?.lasting ?? 0) ||
    (a.month ?? 13) - (b.month ?? 13) || a.id.localeCompare(b.id));
  list.forEach((m, i) => { m.rank = i + 1; m.of = list.length; });
  byYear.set(y, list);
}
export const overridden = (y: number) => Boolean(order[y]?.length);
export const watch: { year: number; updated: string; items: Watch[] }[] = readdirSync(join(data, 'watch')).filter((f) => f.endsWith('.yaml')).sort().reverse()
  .map((f) => ({ year: Number(f.slice(0, 4)), ...read(`watch/${f}`) }));
