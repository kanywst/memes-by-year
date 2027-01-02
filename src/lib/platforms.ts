// Platform names in Japanese. English pages show them as written in the data.
import type { Lang } from './data';

/** Written the same way in Japanese. */
const SAME = new Set(['TikTok', 'Twitter', 'YouTube', 'X', 'Instagram', 'Reddit', 'Facebook', '4chan', 'Usenet', 'Tumblr', 'Twitch', 'Weibo', 'WeChat', 'Something Awful', 'Newgrounds', 'Krautchan', 'YTMND', 'Daum', 'WarcraftMovies', 'VKontakte', 'Ukrainska Pravda', 'Threads', 'The Mushroom Kingdom', 'Techside', 'Slashdot', 'Pikabu', 'Mult.ru', 'LiveJournal', 'Kuaishou', 'Kickstarter', 'GeoCities', 'GameFAQs', 'ForoCoches', 'Fark', 'Fail Blog', 'Facepunch', 'Douyin', 'Dirty.ru', 'Bilibili', 'Amazon', 'Albino Blacksheep', '9GAG']);
const JA: Record<string, string> = {
  '2channel': '2ちゃんねる', Niconico: 'ニコニコ動画', 'Futaba Channel': 'ふたば☆ちゃんねる', 'Ayashii World': 'あやしいわーるど', 'ASCII NET': 'アスキーネット',
  'Samurai Damashii (text site)': '侍魂（テキストサイト）', 'Baidu Tieba': '百度貼吧', 'Baidu Baike': '百度百科', Douban: '豆瓣', 'DC Inside': 'DCインサイド',
  'YouTube Shorts': 'YouTubeショート', 'Instagram Reels': 'Instagramリール',
  Websites: 'ウェブサイト', 'Personal websites': '個人サイト', 'Text site': 'テキストサイト', 'Fan sites': 'ファンサイト', Blogs: 'ブログ', 'Flash animation sites': 'Flashアニメのサイト',
  'Internet forums': 'ネット掲示板', 'Gaming forums': 'ゲームの掲示板', forums: '掲示板', 'Chinese forums': '中国のネット掲示板', 'Polish imageboards': 'ポーランドの画像掲示板', 'Taiwanese message boards': '台湾のネット掲示板',
  'Bulletin board systems': 'パソコン通信', 'Carnegie Mellon bulletin boards': 'カーネギーメロン大学の電子掲示板', 'Korean PC chat': '韓国のパソコン通信', 'College intranet': '大学の学内ネットワーク',
  'File sharing': 'ファイル共有', Email: 'メール', 'Web magazines': 'ウェブ雑誌', 'Online poll': 'ネット投票',
  TV: 'テレビ', 'TV commercial': 'テレビCM', Film: '映画', film: '映画', Radio: 'ラジオ', radio: 'ラジオ', 'VHS tapes': 'VHSテープ', Manga: '漫画',
  Newspaper: '新聞', newspapers: '新聞', 'News media': '報道', Magazine: '雑誌', Magazines: '雑誌', 'College humor magazine': '大学のユーモア雑誌',
  Graffiti: '落書き', graffiti: '落書き', buttons: '缶バッジ', 'Lapel buttons': '缶バッジ', Stickers: 'ステッカー', 'Street posters': '街頭ポスター', Posters: 'ポスター', postcards: 'はがき', cards: 'カード',
  'Woodblock print': '木版画', 'Photocopied office signs': '職場に貼るコピー', 'Photocopied fliers': 'コピーのビラ', 'School notebooks': '学校のノート', 'Postal mail': '郵便',
  'Word of mouth': '口コミ', phone: '電話', Restaurants: '飲食店', Clubs: 'クラブ', clubs: 'クラブ', 'dance halls': 'ダンスホール', stadiums: '競技場', 'fan events': 'ファンイベント',
  'High schools': '高校', 'College campus': '大学のキャンパス', Cinemas: '映画館', ships: '船',
};
const one = (name: string): string => {
  if (JA[name]) return JA[name];
  if (SAME.has(name)) return name;
  throw new Error(`No Japanese name for the platform "${name}". Add it to src/lib/platforms.ts, or to SAME there if Japanese writes it the same way.`);
};
/** "X and Y" and "X, then Y" are translated piece by piece. */
export function platformName(platform: string, lang: Lang): string {
  const then = platform.split(', then ');
  // Every page needs both languages, so an unknown name stops the build whichever is asked for.
  const ja = then.map((t) => t.split(' and ').map(one).join('と')).join('、のちに');
  return lang === 'ja' ? ja : platform;
}
