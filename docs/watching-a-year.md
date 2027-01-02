# Watching the current year

`data/watch/<year>.yaml` lists what is rising now. It is a running list, not a result. In December the ones that lasted get their own file in `data/memes/` and a place in the year's ranking.

```yaml
updated: 2027-01-02
items:
  - id: some-name            # kebab-case; reuse the same id if it later moves to data/memes/
    name: { en: ..., ja: ... }
    original: ...            # native-script name, when there is one
    countries: [KR]
    platform: TikTok
    kind: challenge          # same lists as data/memes
    labels: [music]
    status: rising           # rising, peaking, fading
    firstSeen: 2026-12-10    # date of the earliest source you opened that treats it as a trend
    checked: 2027-01-02
    summary: { en: ..., ja: ... }   # what it is and how people do it, 1-3 sentences
    why: { en: ..., ja: ... }       # the evidence that it is moving: numbers with their date, who picked it up
    media:                          # required, same rules as in adding-a-meme.md
      - { type: youtube, id: abcdefghijk, channel: Exact channel name, alt: { en: ..., ja: ... } }
    sources:                        # 1 or more; the newest within the last 45 days
      - { title: ..., url: "https://..." }
```

Write what a source shows, not a forecast. Drop an item when nothing new has appeared for 90 days.
