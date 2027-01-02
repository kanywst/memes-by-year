// Checks the built site. Run after `npm run build`.
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { parse } from 'yaml';

const dist = new URL('../dist/', import.meta.url).pathname;
const base = '/memes-by-year';
const pages = readdirSync(dist, { recursive: true }).filter((f) => f.endsWith('.html'));
const html = new Map(pages.map((f) => [f, readFileSync(join(dist, f), 'utf8')]));
const ids = readdirSync(new URL('../data/memes/', import.meta.url)).filter((f) => f.endsWith('.yaml')).map((f) => f.slice(0, -5));

test('every meme has a page in both languages', () => {
  for (const id of ids) for (const p of [`memes/${id}/index.html`, `ja/memes/${id}/index.html`]) assert.ok(html.has(p), p);
});

test('internal links and files exist', () => {
  const broken = new Set();
  for (const [page, text] of html)
    for (const [, url] of text.matchAll(/(?:href|src)="(\/[^"#?]*)/g)) {
      if (!url.startsWith(base)) { broken.add(`${page} -> ${url} (outside the base path)`); continue; }
      const path = join(dist, decodeURIComponent(url.slice(base.length)));
      if (!existsSync(url.endsWith('/') ? join(path, 'index.html') : path)) broken.add(`${page} -> ${url}`);
    }
  assert.deepEqual([...broken].slice(0, 20), []);
});

test('each page has one h1, a title, a description and its language', () => {
  for (const [page, text] of html) {
    assert.equal(text.match(/<h1[\s>]/g)?.length, 1, `${page}: h1`);
    assert.match(text, /<title>[^<]+<\/title>/, page);
    assert.match(text, /<meta name="description" content="[^"]+"/, page);
    assert.match(text, new RegExp(`<html lang="${page.startsWith('ja/') ? 'ja' : 'en'}"`), page);
  }
});

test('Japanese pages do not fall back to missing text', () => {
  for (const [page, text] of html) assert.doesNotMatch(text, />\s*(undefined|null|NaN)\s*</, page);
});

test('ranks follow the score, and equal scores share a place', () => {
  const scores = parse(readFileSync(new URL('../data/scores.yaml', import.meta.url), 'utf8'));
  const w = { spread: 30, lasting: 25, known: 20, offshoots: 15, joinable: 10 };
  const total = (id) => Object.entries(w).reduce((t, [k, v]) => t + (scores[id][k] / 5) * v, 0);
  const text = html.get('overall/index.html');
  const shown = [...text.matchAll(/<tr[^>]*>\s*<td class="place"[^>]*>(=?\d+)<\/td>.*?memes\/([a-z0-9-]+)\/.*?<td class="total"[^>]*>(\d+)</gs)].map((m) => ({ place: m[1], id: m[2], total: Number(m[3]) }));
  assert.ok(shown.length > 50, `${shown.length} rows found`);
  for (const r of shown) {
    assert.equal(r.total, total(r.id), r.id);
    const higher = ids.filter((id) => total(id) > r.total).length;
    const same = ids.filter((id) => total(id) === r.total).length;
    assert.equal(r.place, `${same > 1 ? '=' : ''}${higher + 1}`, r.id);
  }
});

test('the method page matches the documented steps', () => {
  const doc = readFileSync(new URL('../docs/how-ranking-works.md', import.meta.url), 'utf8');
  const page = html.get('method/index.html');
  for (const row of doc.match(/^\| `\w+`:.*$/gm)) for (const cell of row.split('|').slice(3, -1).map((c) => c.trim())) assert.ok(page.includes(cell), cell);
});

test('pictures carry an author and a licence', () => {
  for (const [file, c] of Object.entries(JSON.parse(readFileSync(new URL('../data/media.json', import.meta.url), 'utf8')))) assert.ok(c.author && c.license && c.page, file);
});

test('a shared first place is announced as shared', () => {
  for (const [page, text] of html) {
    if (!/^years\/[^/]+\/index\.html$/.test(page) || page === 'years/index.html') continue;
    const shared = /class="place"[^>]*>=1</.test(text);
    assert.equal(/class="no"[^>]*>Joint No\. 1/.test(text), shared, page);
  }
});
