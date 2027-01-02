<img src="public/logo.png" alt="A smug monkey wearing a blue first-place rosette" width="150" align="right">

# Memes by Year

Memes from around the world, sorted by year and ranked on the same five tests. Each one says what it is, where it came from and how people use it, with sources. In English and Japanese.

**Site: <https://kanywst.github.io/memes-by-year/>** ([日本語](https://kanywst.github.io/memes-by-year/ja/))

- [Yearly rankings](https://kanywst.github.io/memes-by-year/years/), [country rankings](https://kanywst.github.io/memes-by-year/countries/) and the [overall ranking](https://kanywst.github.io/memes-by-year/overall/)
- [What is spreading this year](https://kanywst.github.io/memes-by-year/now/), checked every week
- [How the score works](https://kanywst.github.io/memes-by-year/method/)

## Data

| Path | What it holds |
| --- | --- |
| [`data/memes/`](data/memes) | One YAML file per meme |
| [`data/scores.yaml`](data/scores.yaml) | Five scores per meme and the reason for them |
| [`data/order.yaml`](data/order.yaml) | The maintainer's own order for a year, when it differs from the score |
| [`data/watch/`](data/watch) | What is rising in the current year, not ranked yet |
| [`data/media.json`](data/media.json) | Author and licence of every picture |

To suggest a meme or correct one, open an issue with a source. The format and the rules are in [docs/adding-a-meme.md](docs/adding-a-meme.md).

## Run it

```sh
npm ci
npm run dev        # local site
npm run media      # download pictures for new entries
npm run ci         # check the data, build, test the pages
```

`npm run validate:online` also checks that every picture and video still exists.

## License

Code is [MIT](LICENSE). Text and data are [CC BY-SA 4.0](LICENSE-CONTENT). Pictures keep the license of their authors, listed in `data/media.json`. Videos are embedded from YouTube.
