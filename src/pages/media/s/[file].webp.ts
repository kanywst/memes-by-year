// Small still copies of our pictures, for tiles and tables.
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import sharp from 'sharp';
import { credits } from '../../../lib/data';
const at = (file: string) => join(process.cwd(), 'public/media', `${file}.webp`);
export const getStaticPaths = () => Object.values(credits).filter((c) => c.src).map((c) => c.src!.replace('.webp', '')).filter((f) => existsSync(at(f))).map((file) => ({ params: { file } }));
export const GET = async ({ params }: { params: { file: string } }) =>
  new Response(new Uint8Array(await sharp(at(params.file)).resize({ width: 480, withoutEnlargement: true }).webp({ quality: 74 }).toBuffer()), { headers: { 'content-type': 'image/webp' } });
