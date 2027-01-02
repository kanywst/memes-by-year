# Weekly update

Once a week, for the newest year only (2027 now). Older years change when someone finds a mistake or a gap.

1. Open `data/watch/<year>.yaml`. For each item, look for anything new since `checked`. Update `status`, `why`, `sources` and `checked`. Remove items with nothing new for 90 days.
2. Look for new ones in the sources below. Add what has clearly spread, following [watching-a-year.md](watching-a-year.md). Every item needs a picture.
3. Leave the items in the watch file until December. A year is either watched or ranked, and `npm run validate` rejects a meme from a year that still has a watch file.
4. Run `npm run media`, `npm run validate:online` and `npm run ci`, then push to `main`.

In December, settle the year: every item in the watch file either gets its own entry following [adding-a-meme.md](adding-a-meme.md) and a score following [how-ranking-works.md](how-ranking-works.md), or is dropped. In the same commit, delete that watch file and start the next year's with at least one item, and review the `lasting` score of every meme from the last ten years.

## Where new memes show up

| Region | Source | How often |
| --- | --- | --- |
| English | [Know Your Meme](https://knowyourmeme.com/memes) entries and its monthly and yearly polls | daily, month end, December |
| English | [New Engen TikTok trends](https://newengen.com/insights/tiktok-trends/) | weekly |
| World | [Trendhaus](https://trendhaus.ai/tiktok-trends/), [Virlo](https://virlo.ai/trends) | daily |
| Korea | [Careet](https://www.careet.net/), [Mimmim Lab](https://www.mimmimlab.com/memes.html), [Instablank](https://www.instablank.com/) | weekly |
| Japan | [HA-LU trend report](https://ha-lu.jp/column/trend-report-2026-12), [slangverse](https://slangverse.jp/) | monthly |
| Japan | [Net Buzzword 100](https://nettrend100.jp/), [New Words and Buzzwords Award](https://www.jiyu.co.jp/singo/) | November and December |

Trend trackers are good for finding a meme and weak as proof. Back them with news or the original post.
