// Only the flags the site uses, from flag-icons (MIT).
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { flagCodes } from '../../lib/data';
export const getStaticPaths = () => flagCodes.map((c) => ({ params: { code: c.toLowerCase() } }));
export const GET = ({ params }: { params: { code: string } }) =>
  new Response(readFileSync(join(process.cwd(), 'node_modules/flag-icons/flags/4x3', `${params.code}.svg`), 'utf8'), { headers: { 'content-type': 'image/svg+xml' } });
