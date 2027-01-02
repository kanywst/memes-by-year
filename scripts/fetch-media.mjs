// Downloads the Commons images named in data/memes into public/media and records their credits in data/media.json.
// Files already fetched are skipped. --credits stops after the credits. Usage: node scripts/fetch-media.mjs [--credits]
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import sharp from 'sharp';
import { parse } from 'yaml';
import { LICENSE_OK } from './licenses.mjs';

const root = new URL('../', import.meta.url);
const out = new URL('public/media/', root);
const index = new URL('data/media.json', root);
const UA = { 'user-agent': 'memes-by-year/0.1 (static site build)' };
mkdirSync(out, { recursive: true });
const known = existsSync(index) ? JSON.parse(readFileSync(index, 'utf8')) : {};
const wanted = new Set();
for (const f of readdirSync(new URL('data/memes/', root)).filter((f) => f.endsWith('.yaml')))
  for (const m of parse(readFileSync(new URL(`data/memes/${f}`, root), 'utf8')).media ?? []) if (m.type === 'commons') wanted.add(m.file);

for (const f of readdirSync(new URL('data/watch/', root)).filter((f) => f.endsWith('.yaml')))
  for (const i of parse(readFileSync(new URL(`data/watch/${f}`, root), 'utf8')).items ?? []) for (const m of i.media ?? []) if (m.type === 'commons') wanted.add(m.file);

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
for (const file of [...wanted].sort()) if (known[file]?.remote || (known[file]?.src && existsSync(new URL(known[file].src, out)))) result[file] = known[file];
const save = () => writeFileSync(index, JSON.stringify(Object.fromEntries(Object.entries(result).sort()), null, 2) + '\n');
// A file narrower than 960 comes back as the original, which Commons serves far less freely than a thumbnail.
const small = (u, width) => (u.includes('/thumb/') || u.endsWith('.gif') || width <= 500 ? u : u.replace('/commons/', '/commons/thumb/') + '/500px-' + u.split('/').pop());
const pause = (ms) => new Promise((s) => setTimeout(s, ms));

// First the credits, 50 files to a request. Until its copy is here, a picture is shown from Commons itself.
const unknown = [...wanted].filter((f) => !result[f]);
for (let i = 0; i < unknown.length; i += 50) {
  const batch = unknown.slice(i, i + 50);
  const api = 'https://commons.wikimedia.org/w/api.php?format=json&action=query&prop=imageinfo&iiprop=url|extmetadata|mime|size&iiurlwidth=960&titles=' + encodeURIComponent(batch.join('|'));
  const { query } = await (await get(api)).json();
  const title = new Map((query.normalized ?? []).map((n) => [n.from, n.to]));
  for (const file of batch) {
    const info = Object.values(query.pages).find((p) => p.title === (title.get(file) ?? file))?.imageinfo?.[0];
    if (!info) { failed++; console.error(`${file}: not on Commons`); continue; }
    const x = info.extmetadata;
    if (!LICENSE_OK.test(plain(x.LicenseShortName?.value))) { failed++; console.error(`${file}: license "${plain(x.LicenseShortName?.value)}" not accepted`); continue; }
    const remote = small((info.mime === 'image/gif' ? info.url : info.thumburl).split('?')[0], info.width);
    result[file] = { src: null, remote, width: info.thumbwidth, height: info.thumbheight, author: plain(x.Artist?.value) || 'Unknown author', license: plain(x.LicenseShortName?.value), licenseUrl: x.LicenseUrl?.value ?? null, page: info.descriptionurl };
  }
  save();
}
console.log(`${Object.keys(result).length} credits, ${failed} failed`);

// Then our own copies, one by one, because Commons limits unregistered clients.
if (!process.argv.includes('--credits')) {
  for (const [file, c] of Object.entries(result).filter(([, c]) => !c.src || !existsSync(new URL(c.src, out)))) {
    try {
      const buf = Buffer.from(await (await get(c.remote)).arrayBuffer());
      const { info: meta, data } = await sharp(buf, { animated: /\.gif$/i.test(file) }).resize({ width: 960, withoutEnlargement: true }).webp({ quality: 80 }).toBuffer({ resolveWithObject: true });
      c.src = `${createHash('sha1').update(file).digest('hex').slice(0, 12)}.webp`;
      writeFileSync(new URL(c.src, out), data);
      Object.assign(c, { width: meta.width, height: meta.pageHeight ?? meta.height });
      delete c.remote;
      save(); // so an interrupted run picks up where it stopped
      await pause(1500);
    } catch (e) { failed++; console.error(`${file}: ${e.message}`); }
  }
}
if (!failed) save(); // drops the credits of pictures no entry uses any more
const keep = new Set(Object.values(result).map((r) => r.src));
if (!failed) for (const f of readdirSync(out)) if (!keep.has(f)) rmSync(new URL(f, out));
process.exit(failed ? 1 : 0);
