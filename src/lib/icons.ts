// Line icons from Tabler (MIT) and platform logos from Simple Icons (CC0), read at build time.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import * as logos from 'simple-icons';
import type { Field } from './data';

const tabler = (name: string) => readFileSync(join(process.cwd(), 'node_modules/@tabler/icons/icons/outline', `${name}.svg`), 'utf8').match(/<svg[^>]*>([\s\S]*)<\/svg>/)![1].replace(/<path stroke="none"[^>]*\/>/, '').replace(/\s*\n\s*/g, '');
const line = (names: Record<string, string>) => Object.fromEntries(Object.entries(names).map(([k, v]) => [k, tabler(v)]));

export const KIND_ICON: Record<string, string> = line({
  phrase: 'quote', dance: 'stretching', pose: 'hand-two-fingers', challenge: 'flame', format: 'template', character: 'mood-smile',
  event: 'calendar-event', image: 'photo', video: 'movie', sound: 'volume', copypasta: 'copy', 'text-art': 'typography',
});
export const FIELD_ICON = line({ spread: 'world', lasting: 'hourglass', known: 'device-tv', offshoots: 'git-fork', joinable: 'users-group' }) as Record<Field, string>;
export const WORLD = tabler('world');

const brand: [RegExp, string][] = [
  [/tiktok|douyin/i, logos.siTiktok.path], [/youtube/i, logos.siYoutube.path], [/twitter|^x\b/i, logos.siX.path], [/instagram/i, logos.siInstagram.path],
  [/reddit/i, logos.siReddit.path], [/facebook/i, logos.siFacebook.path], [/4chan/i, logos.si4chan.path], [/niconico/i, logos.siNiconico.path],
  [/tumblr/i, logos.siTumblr.path], [/twitch/i, logos.siTwitch.path], [/weibo/i, logos.siSinaweibo.path], [/bilibili/i, logos.siBilibili.path],
  [/vkontakte/i, logos.siVk.path], [/baidu/i, logos.siBaidu.path], [/newgrounds/i, logos.siNewgrounds.path],
];
const plain: [RegExp, string][] = [
  [/^tv|television|film|cinema|vhs/i, tabler('device-tv')], [/mail/i, tabler('mail')], [/radio|club/i, tabler('radio')],
  [/news|magazine|manga|poster|flier|photocop|print|sticker|button|notebook|graffiti/i, tabler('news')], [/mouth|school|campus|phone/i, tabler('users')],
  [/2channel|futaba|usenet|forum|board|bbs|chan|chat|slashdot|awful|world/i, tabler('messages')],
];
/** The logo or icon of the first platform named, and whether it is a solid logo. */
export function platformIcon(platform: string): { path: string; solid: boolean } {
  const first = platform.split(/,| and /)[0];
  const b = brand.find(([re]) => re.test(first));
  return b ? { path: `<path d="${b[1]}"/>`, solid: true } : { path: plain.find(([re]) => re.test(first))?.[1] ?? tabler('world-www'), solid: false };
}
