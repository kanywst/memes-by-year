// Checks data/memes/*.yaml. --online also asks Commons and YouTube whether each image or video exists.
// Usage: node scripts/validate.mjs [--online] [id ...]
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { parse } from 'yaml';
import { LICENSE_OK } from './licenses.mjs';

export const KINDS = ['image', 'video', 'phrase', 'text-art', 'copypasta', 'dance', 'pose', 'challenge', 'character', 'sound', 'format', 'event'];
export const LABELS = ['animals', 'games', 'anime-manga', 'film-tv', 'music', 'politics', 'sports', 'tech', 'work-school', 'food', 'celebrities', 'advertising', 'news', 'relationships', 'science', 'slang', 'reaction', 'absurd', 'wholesome', 'hoax-legend', 'nostalgia', 'art-design', 'ai-generated', 'internet-culture'];
const args = process.argv.slice(2);
const online = args.includes('--online');
const only = args.filter((a) => !a.startsWith('--'));
const dir = new URL('../data/memes/', import.meta.url);
const KEYS = ['name', 'original', 'year', 'month', 'countries', 'platform', 'kind', 'labels', 'summary', 'origin', 'usage', 'sample', 'note', 'media', 'sources'];
const WATCH_KEYS = ['id', 'name', 'original', 'countries', 'platform', 'kind', 'labels', 'media', 'status', 'firstSeen', 'checked', 'summary', 'why', 'sources'];
const credits = JSON.parse(readFileSync(new URL('../data/media.json', import.meta.url), 'utf8'));
const errors = [];
const all = [];
const commons = [];

const text = (v) => typeof v === 'string' && v.trim().length > 0;
// Exactly en and ja: an unquoted comma inside { } would split the text into extra keys.
const both = (v) => v && text(v.en) && text(v.ja) && Object.keys(v).length === 2;
const places = (v) => Array.isArray(v) && v.length > 0 && v.every((c) => /^([A-Z]{2}|INT)$/.test(c));
const day = (v) => text(v) && /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(v));
// A misspelt key would be ignored without a word.
const unknown = (v, keys) => Object.keys(v ?? {}).filter((k) => !keys.includes(k));
const url = (v) => { try { return /^https?:$/.test(new URL(v).protocol); } catch { return false; } };

async function checkMedia(id, media, bad) {
  if (!media?.length) bad('needs at least one picture (media)');
  for (const i of media ?? []) {
    if (!both(i.alt)) bad('media.alt needs en and ja');
    if (i.type === 'commons') {
      if (!/^File:.+\.\w+$/.test(i.file ?? '')) bad('commons media needs file: "File:..."');
      const c = credits[i.file];
      if (!c) bad(`no credit for ${i.file}: check the name, then run npm run media`);
      else if (!c.src || !existsSync(new URL(`../public/media/${c.src}`, import.meta.url))) bad(`no copy of ${i.file}: run npm run media`);
      else if (!LICENSE_OK.test(c.license ?? '')) bad(`license "${c.license}" not accepted: ${i.file}`);
    } else if (i.type === 'youtube') {
      if (!/^[\w-]{11}$/.test(i.id ?? '')) bad('youtube media needs an 11-character id');
      if (!text(i.channel)) bad('youtube media needs channel');
    } else bad(`unknown media type ${i.type}`);
    if (!online) continue;
    try {
      if (i.type === 'commons') {
        commons.push([id, i.file]);
      } else {
        const r = await fetch(`https://www.youtube.com/oembed?format=json&url=https://www.youtube.com/watch?v=${i.id}`);
        if (!r.ok) bad(`YouTube ${i.id}: HTTP ${r.status}`);
        else { const j = await r.json(); if (j.author_name !== i.channel) bad(`YouTube ${i.id}: channel is "${j.author_name}", not "${i.channel}"`); }
      }
    } catch (e) { bad(`${i.file ?? i.id}: ${e.cause?.message ?? e.message}`); }
  }
}

for (const f of readdirSync(dir).filter((f) => f.endsWith('.yaml')).sort()) {
  const id = f.replace(/\.yaml$/, '');
  if (only.length && !only.includes(id)) continue;
  const bad = (m) => errors.push(`${id}: ${m}`);
  let m;
  try { m = parse(readFileSync(new URL(f, dir), 'utf8')); } catch (e) { bad(`YAML: ${e.message}`); continue; }
  // An unquoted " #" starts a YAML comment and silently cuts the text off.
  let inBlock = false;
  for (const line of readFileSync(new URL(f, dir), 'utf8').split('\n')) {
    if (/^\S/.test(line)) inBlock = /[|>][-+\d]*$/.test(line);
    if (!inBlock && /^\s+(en|ja): [^"'|>].*\s#/.test(line)) bad(`quote this text, it is cut off at "#": ${line.trim().slice(0, 50)}`);
  }
  if (!m || typeof m !== 'object') { bad('empty file'); continue; }
  all.push([id, m]);
  for (const k of unknown(m, KEYS)) bad(`unknown key ${k}`);
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(id)) bad('file name must be kebab-case ascii');
  if (!both(m.name)) bad('name.en and name.ja are required');
  if (!Number.isInteger(m.year) || m.year < 1800 || m.year > new Date().getUTCFullYear()) bad('year must be an integer from 1800 to this year');
  if (m.month !== undefined && !(Number.isInteger(m.month) && m.month >= 1 && m.month <= 12)) bad('month must be 1-12');
  if (!places(m.countries)) bad('countries: ISO 3166 alpha-2 codes, or INT');
  if (!text(m.platform)) bad('platform is required');
  if (!KINDS.includes(m.kind)) bad(`kind must be one of ${KINDS.join(', ')}`);
  if (!(Array.isArray(m.labels) && m.labels.length >= 1 && m.labels.length <= 3 && m.labels.every((l) => LABELS.includes(l)))) bad(`labels: 1 to 3 of ${LABELS.join(', ')}`);
  for (const k of ['summary', 'origin', 'usage']) if (!both(m[k])) bad(`${k}.en and ${k}.ja are required`);
  if (m.sample !== undefined && !text(m.sample)) bad('sample must be text');
  if (m.note !== undefined && !both(m.note)) bad('note needs en and ja');
  if (!Array.isArray(m.sources) || m.sources.length < 2) bad('at least 2 sources');
  for (const s of m.sources ?? []) if (!text(s.title) || !url(s.url)) bad(`bad source ${JSON.stringify(s)}`);
  await checkMedia(id, m.media, bad);
}
const wdir = new URL('../data/watch/', import.meta.url);
const watched = [];
for (const f of only.length || !existsSync(wdir) ? [] : readdirSync(wdir).filter((f) => f.endsWith('.yaml'))) {
  const w = parse(readFileSync(new URL(f, wdir), 'utf8'));
  const bad = (m) => errors.push(`watch/${f}: ${m}`);
  if (!/^\d{4}\.yaml$/.test(f)) bad('file name must be YYYY.yaml');
  if (!day(w?.updated)) bad('updated must be a date');
  if (!Array.isArray(w?.items) || !w.items.length) { bad('needs at least one item'); continue; }
  for (const [id, m] of all) if (m.year === Number(f.slice(0, 4))) bad(`${id} is ranked in this year already. Settle the year first: see docs/weekly-update.md`);
  watched.push([f, w.items]);
}
if (watched.length > 1) errors.push('watch: keep one year at a time. Settle the old one first: see docs/weekly-update.md');
for (const [f, items] of watched) for (const i of items) await checkMedia(`watch/${i.id}`, i.media, (m) => errors.push(`watch/${f} ${i.id}: ${m}`));
// Commons limits unregistered clients, so ask about 50 files per request.
for (let n = 0; n < commons.length; n += 50) {
  const batch = commons.slice(n, n + 50);
  const files = [...new Set(batch.map(([, f]) => f))];
  const u = 'https://commons.wikimedia.org/w/api.php?format=json&action=query&prop=imageinfo&iiprop=extmetadata&titles=' + encodeURIComponent(files.join('|'));
  let r;
  for (let t = 1; t <= 4; t++) {
    r = await fetch(u, { headers: { 'user-agent': 'memes-by-year/0.1 (static site build)' } });
    if (r.status !== 429) break;
    await new Promise((s) => setTimeout(s, 5000 * t));
  }
  if (!r.ok) { errors.push(`Commons: HTTP ${r.status}, ${files.length} files not checked`); continue; }
  const { query } = await r.json();
  const title = new Map((query.normalized ?? []).map((x) => [x.from, x.to]));
  for (const [id, f] of batch) {
    const p = Object.values(query.pages).find((p) => p.title === (title.get(f) ?? f));
    const lic = p?.imageinfo?.[0]?.extmetadata?.LicenseShortName?.value;
    if (!p?.imageinfo) errors.push(`${id}: not on Commons: ${f}`);
    else if (!LICENSE_OK.test(lic ?? '')) errors.push(`${id}: license "${lic}" not accepted: ${f}`);
  }
}
if (!only.length) {
  const ids = new Set(all.map(([id]) => id));
  const load = (p) => { const u = new URL(`../data/${p}`, import.meta.url); return existsSync(u) ? parse(readFileSync(u, 'utf8')) ?? {} : {}; };
  const scores = load('scores.yaml');
  const unscored = [...ids].filter((id) => !scores[id]);
  if (unscored.length) errors.push(`scores.yaml: ${unscored.length} without scores: ${unscored.slice(0, 40).join(' ')}`);
  for (const [id, s] of Object.entries(scores)) {
    if (!ids.has(id)) errors.push(`scores.yaml: no meme called ${id}`);
    if (!both(s.because)) errors.push(`scores.yaml: ${id}.because needs en and ja`);
    for (const k of ['spread', 'lasting', 'known', 'offshoots', 'joinable']) if (!Number.isInteger(s[k]) || s[k] < 0 || s[k] > 5) errors.push(`scores.yaml: ${id}.${k} must be 0-5`);
  }
  // Everything before 1990 shares one ranking, kept under 0 as in src/lib/data.ts.
  const bucket = (y) => (y < 1990 ? 0 : y);
  for (const [y, list] of Object.entries(load('order.yaml'))) {
    if (!Array.isArray(list)) { errors.push(`order.yaml: ${y} needs a list of ids`); continue; }
    if (new Set(list).size !== list.length) errors.push(`order.yaml: ${y} names a meme twice`);
    for (const id of list) { const m = all.find(([i]) => i === id)?.[1]; if (!m || bucket(m.year) !== Number(y)) errors.push(`order.yaml: ${id} is not a meme of ${y}${Number(y) < 1990 ? ' (use 0 for all years before 1990)' : ''}`); }
  }
  for (const [f, items] of watched) {
    const seen = new Set();
    for (const i of items) {
      const bad = (m) => errors.push(`watch/${f} ${i.id}: ${m}`);
      if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(i.id ?? '') || seen.has(i.id)) bad('id must be unique kebab-case');
      seen.add(i.id);
      for (const k of unknown(i, WATCH_KEYS)) bad(`unknown key ${k}`);
      if (!text(i.platform)) bad('platform is required');
      if (!places(i.countries)) bad('countries: ISO 3166 alpha-2 codes, or INT');
      for (const k of ['name', 'summary', 'why']) if (!both(i[k])) bad(`${k}.en and ${k}.ja are required`);
      if (!KINDS.includes(i.kind)) bad(`unknown kind ${i.kind}`);
      if (!i.labels?.length || !i.labels.every((l) => LABELS.includes(l))) bad('unknown or missing labels');
      if (!['rising', 'peaking', 'fading'].includes(i.status)) bad('status must be rising, peaking or fading');
      for (const k of ['firstSeen', 'checked']) if (!day(i[k])) bad(`${k} must be a date`);
      if (!i.sources?.length || !i.sources.every((s) => text(s.title) && url(s.url))) bad('needs a source with title and url');
    }
  }
}
for (const id of only) if (!existsSync(new URL(`${id}.yaml`, dir))) errors.push(`no meme called ${id}`);
const names = new Map();
for (const [id, m] of all) {
  const k = m?.name?.en?.toLowerCase();
  if (names.has(k)) errors.push(`${id}: same English name as ${names.get(k)}`);
  names.set(k, id);
}
if (errors.length) { console.error(errors.join('\n')); console.error(`\n${errors.length} problem(s) in ${all.length} memes`); process.exit(1); }
console.log(`${all.length} memes OK${online ? ' (media checked online)' : ''}`);
