// Downloads the Commons images named in data/memes into public/media and records their credits in data/media.json.
// Files already fetched are skipped. Usage: node scripts/fetch-media.mjs
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import sharp from 'sharp';
import { parse } from 'yaml';

const root = new URL('../', import.meta.url);
const out = new URL('public/media/', root);
const index = new URL('data/media.json', root);
const UA = { 'user-agent': 'memes-by-year/0.1 (static site build)' };
mkdirSync(out, { recursive: true });
const known = existsSync(index) ? JSON.parse(readFileSync(index, 'utf8')) : {};
const wanted = new Set();
for (const f of readdirSync(new URL('data/memes/', root)).filter((f) => f.endsWith('.yaml')))
  for (const m of parse(readFileSync(new URL(`data/memes/${f}`, root), 'utf8')).media ?? []) if (m.type === 'commons') wanted.add(m.file);

const plain = (html = '') => html.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#0?39;/g, "'").replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();
const get = async (u) => {
  for (let i = 0; ; i++) {
    const r = await fetch(u, { headers: UA });
    if (r.ok) return r;
    if (i === 5 || ![429, 500, 502, 503].includes(r.status)) throw new Error(`HTTP ${r.status} ${u}`);
    await new Promise((s) => setTimeout(s, Math.min(90, Number(r.headers.get('retry-after')) || 2 * (i + 1)) * 1000));
  }
};

let failed = 0;
const result = {};
const missing = [];
for (const file of [...wanted].sort()) {
  if (known[file] && existsSync(new URL(known[file].src, out))) result[file] = known[file];
  else missing.push(file);
}
const save = () => writeFileSync(index, JSON.stringify(Object.fromEntries(Object.entries(result).sort()), null, 2) + '\n');
const pause = (ms) => new Promise((s) => setTimeout(s, ms));
// Commons limits unregistered clients, so ask about 50 files at a time and download one by one.
for (let i = 0; i < missing.length; i += 50) {
  const batch = missing.slice(i, i + 50);
  const api = 'https://commons.wikimedia.org/w/api.php?format=json&action=query&prop=imageinfo&iiprop=url|extmetadata|mime&iiurlwidth=960&titles=' + encodeURIComponent(batch.join('|'));
  const { query } = await (await get(api)).json();
  const title = new Map((query.normalized ?? []).map((n) => [n.from, n.to]));
  for (const file of batch) {
    try {
      const info = Object.values(query.pages).find((p) => p.title === (title.get(file) ?? file))?.imageinfo?.[0];
      if (!info) throw new Error('not on Commons');
      const x = info.extmetadata;
      const animated = info.mime === 'image/gif';
      const buf = Buffer.from(await (await get(animated ? info.url : info.thumburl)).arrayBuffer());
      const { info: meta, data } = await sharp(buf, { animated }).resize({ width: 960, withoutEnlargement: true }).webp({ quality: 80 }).toBuffer({ resolveWithObject: true });
      const src = `${createHash('sha1').update(file).digest('hex').slice(0, 12)}.webp`;
      writeFileSync(new URL(src, out), data);
      result[file] = { src, width: meta.width, height: meta.pageHeight ?? meta.height, author: plain(x.Artist?.value) || 'Unknown author', license: plain(x.LicenseShortName?.value), licenseUrl: x.LicenseUrl?.value ?? null, page: info.descriptionurl };
      save(); // so an interrupted run picks up where it stopped
      await pause(1500);
    } catch (e) { failed++; console.error(`${file}: ${e.message}`); }
  }
}
save();
const keep = new Set(Object.values(result).map((r) => r.src));
if (!failed) for (const f of readdirSync(out)) if (!keep.has(f)) rmSync(new URL(f, out));
console.log(`${Object.keys(result).length} images, ${failed} failed`);
process.exit(failed ? 1 : 0);
