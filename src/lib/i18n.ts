import { EARLY, FIRST_YEAR, bucket, type Credit, type Field, type Lang, type Meme, type Scores, type Text } from './data';

export const base = import.meta.env.BASE_URL.replace(/\/$/, '');
export const href = (lang: Lang, path = '') => `${base}/${lang === 'ja' ? 'ja/' : ''}${path}`;

/** A 480-pixel copy for tiles and tables. */
export const smallUrl = (c: Credit) => (c.src ? `${base}/media/s/${c.src}` : c.remote!);
export const fileUrl = (c: Credit) => (c.src ? `${base}/media/${c.src}` : c.remote!);

export const ui = {
  site: { en: 'Memes by Year', ja: '世界ミーム年鑑' },
  tagline: {
    en: 'The memes of every year, from every country, ranked on the same five tests.',
    ja: '世界中のミームを年ごとに集め、同じ5つの基準で順位を付けています。',
  },
  overall: { en: 'Overall', ja: '総合' },
  years: { en: 'Years', ja: '年別' },
  countries: { en: 'Countries', ja: '国別' },
  all: { en: 'Search', ja: '検索' },
  method: { en: 'How we score', ja: '採点の基準' },
  rank: { en: 'Rank', ja: '順位' },
  meme: { en: 'Meme', ja: 'ミーム' },
  year: { en: 'Year', ja: '年' },
  country: { en: 'Took off in', ja: '広まった国' },
  total: { en: 'Total', ja: '合計' },
  outOf: { en: 'out of 100', ja: '/ 100点' },
  winners: { en: 'The top meme of every year', ja: '歴代1位' },
  origin: { en: 'Where it came from', ja: '由来と広まり方' },
  usage: { en: 'How people use it', ja: '使い方' },
  note: { en: 'Note', ja: '補足' },
  sources: { en: 'Sources', ja: '出典' },
  score: { en: 'Score', ja: '採点' },
  platform: { en: 'First spread on', ja: '最初に広まった場所' },
  form: { en: 'Form', ja: '形' },
  labels: { en: 'Labels', ja: 'ラベル' },
  ownOrder: { en: 'The maintainer set the order for this year by hand.', ja: 'この年の順位は管理人が手で決めています。' },
  notYear: { en: 'No single home', ja: '特定の国なし' },
  play: { en: 'Play video', ja: '動画を再生' },
} satisfies Record<string, Text>;

export const FIELD: Record<Field, Text> = {
  spread: { en: 'Spread', ja: '広がり' },
  lasting: { en: 'Lasting', ja: '寿命' },
  known: { en: 'Known offline', ja: '知名度' },
  offshoots: { en: 'Offshoots', ja: '派生' },
  joinable: { en: 'Joinable', ja: '参加' },
};
export const FIELD_LONG: Record<Field, Text> = {
  spread: { en: 'How far it travelled', ja: 'どこまで広がったか' },
  lasting: { en: 'How long people kept using it', ja: 'どれだけ長く使われたか' },
  known: { en: 'How far it got outside the internet', ja: 'ネットの外でも知られたか' },
  offshoots: { en: 'What it gave birth to', ja: '何を生んだか' },
  joinable: { en: 'Whether ordinary people did it themselves', ja: '普通の人が自分でやったか' },
};
/** What 0 to 5 points mean for each test. Keep in step with docs/how-ranking-works.md. */
export const STEPS: Record<Field, Record<Lang, string[]>> = {
  spread: {
    en: ['one community', 'one platform', 'one country, several platforms', 'several countries', 'most regions of the world', 'nearly everywhere people are online'],
    ja: ['1つのコミュニティの中だけ', '1つのサービスの中だけ', '1つの国の複数のサービス', '複数の国', '世界の大半の地域', 'ネットのある所ならほぼどこでも'],
  },
  lasting: {
    en: ['days', 'weeks', 'months', '1 to 3 years', '4 to 9 years', '10 years or more'],
    ja: ['数日', '数週間', '数か月', '1〜3年', '4〜9年', '10年以上'],
  },
  known: {
    en: ['not at all', 'trade or niche press', 'national news', 'TV, ads or politicians used it', 'news in many countries', 'people who are never online know it'],
    ja: ['知られていない', '専門メディアだけ', '全国ニュース', 'テレビ、広告、政治家が使った', '多くの国でニュースになった', 'ネットを見ない人も知っている'],
  },
  offshoots: {
    en: ['nothing', 'a few variants', 'many remixes', 'its own format or sub-genre', 'other famous memes came from it', 'it changed a language, a law or a business'],
    ja: ['なし', '少しの変種', '多くの改変', '独自の型やジャンル', '別の有名なミームが生まれた', '言葉、法律、商売を変えた'],
  },
  joinable: {
    en: ['only watched', 'shared as is', 'captioned or quoted', 'remade by many', 'remade by millions', 'anyone could do it, with no tools'],
    ja: ['見るだけ', 'そのまま共有', '文字を足す、引用する', '大勢が作り直した', '何百万人もが作り直した', '道具なしで誰でもできる'],
  },
};

export const KIND: Record<string, Text> = {
  image: { en: 'Image', ja: '画像' }, video: { en: 'Video', ja: '動画' }, phrase: { en: 'Phrase', ja: '言葉' },
  'text-art': { en: 'Text art', ja: '文字絵・顔文字' }, copypasta: { en: 'Copypasta', ja: 'コピペ' }, dance: { en: 'Dance', ja: 'ダンス' },
  pose: { en: 'Pose', ja: 'ポーズ' }, challenge: { en: 'Challenge', ja: 'チャレンジ' }, character: { en: 'Character', ja: 'キャラクター' },
  sound: { en: 'Sound', ja: '音' }, format: { en: 'Format', ja: 'テンプレ' }, event: { en: 'Event', ja: '出来事' },
};
export const LABEL: Record<string, Text> = {
  animals: { en: 'Animals', ja: '動物' }, games: { en: 'Games', ja: 'ゲーム' }, 'anime-manga': { en: 'Anime and manga', ja: 'アニメ・漫画' },
  'film-tv': { en: 'Film and TV', ja: '映画・テレビ' }, music: { en: 'Music', ja: '音楽' }, politics: { en: 'Politics', ja: '政治' },
  sports: { en: 'Sports', ja: 'スポーツ' }, tech: { en: 'Technology', ja: 'テクノロジー' }, 'work-school': { en: 'Work and school', ja: '仕事・学校' },
  food: { en: 'Food', ja: '食べ物' }, celebrities: { en: 'Celebrities', ja: '有名人' }, advertising: { en: 'Advertising', ja: '広告' },
  news: { en: 'News', ja: 'ニュース' }, relationships: { en: 'Relationships', ja: '恋愛・人間関係' }, science: { en: 'Science', ja: '科学' },
  slang: { en: 'Slang', ja: 'スラング' }, reaction: { en: 'Reaction', ja: 'リアクション' }, absurd: { en: 'Absurd', ja: 'シュール' },
  wholesome: { en: 'Wholesome', ja: 'ほっこり' }, 'hoax-legend': { en: 'Hoaxes and legends', ja: 'デマ・都市伝説' }, nostalgia: { en: 'Nostalgia', ja: '懐かしい' },
  'art-design': { en: 'Art and design', ja: 'アート・デザイン' }, 'ai-generated': { en: 'AI-made', ja: 'AI生成' }, 'internet-culture': { en: 'Internet culture', ja: 'ネット文化' },
};
export const STATUS: Record<string, Text> = {
  rising: { en: 'Rising', ja: '上昇中' }, peaking: { en: 'Peaking', ja: 'ピーク' }, fading: { en: 'Fading', ja: '下降中' },
};

export const yearSlug = (year: number) => (bucket(year) === EARLY ? `before-${FIRST_YEAR}` : String(year));
/** A year as a tab or tile label: "2016", or "Before 1990". */
export const yearName = (year: number, lang: Lang) => (bucket(year) === EARLY ? (lang === 'ja' ? `${FIRST_YEAR - 1}年以前` : `Before ${FIRST_YEAR}`) : String(year));
/** A year inside a sentence: "2016年", "2016", or "before 1990". */
export const yearIn = (year: number, lang: Lang) => (bucket(year) === EARLY ? (lang === 'ja' ? `${FIRST_YEAR - 1}年以前` : `before ${FIRST_YEAR}`) : lang === 'ja' ? `${year}年` : String(year));

const regions = { en: new Intl.DisplayNames('en', { type: 'region' }), ja: new Intl.DisplayNames('ja', { type: 'region' }) };
const short: Record<string, string> = { US: 'アメリカ', GB: 'イギリス', HK: '香港' };
export const country = (code: string, lang: Lang) => (lang === 'ja' && short[code]) || (regions[lang].of(code) ?? code);
export const places = (m: { countries: string[] }, lang: Lang) => {
  const named = m.countries.filter((c) => c !== 'INT').map((c) => country(c, lang));
  return named.length ? named.join(lang === 'ja' ? '、' : ', ') : ui.notYear[lang];
};
export const when = (m: Meme, lang: Lang) => {
  if (!m.month) return lang === 'ja' ? `${m.year}年` : String(m.year);
  return new Date(Date.UTC(m.year, m.month - 1)).toLocaleDateString(lang === 'ja' ? 'ja-JP' : 'en-US', { year: 'numeric', month: 'long', timeZone: 'UTC' });
};
export const points = (s: Scores, k: Field, w: number) => (s[k] / 5) * w;
/** "=2" when several share a place. */
export const placeText = (place: number, all: number[]) => `${all.filter((p) => p === place).length > 1 ? '=' : ''}${place}`;
/** "No. 1 of 2016", or "Joint No. 1 of 2000" when several share it. Japanese: `where` goes in front. */
export const firstTitle = (joint: boolean, where: string, lang: Lang) => (lang === 'ja' ? `${where}${joint ? '同率' : ''}1位` : `${joint ? 'Joint No. 1' : 'No. 1'} ${where}`);
/** Names of everyone in first place, for a tile. */
export const names = (list: { name: Text }[], lang: Lang) => list.map((m) => m.name[lang]).join(' / ');
/** Route params for a page that exists in both languages: English at the root, Japanese under /ja/. */
export const bothLangs = () => [
  { params: { lang: undefined }, props: { lang: 'en' as Lang } },
  { params: { lang: 'ja' }, props: { lang: 'ja' as Lang } },
];
