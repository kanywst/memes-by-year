# Adding a meme

One file per meme: `data/memes/<id>.yaml`. Then add its score to `data/scores.yaml` ([how-ranking-works.md](how-ranking-works.md)), run `npm run media` to fetch its picture, and check it with `npm run validate:online -- <id>` and `npm run ci`.

```yaml
name: { en: Dancing Baby, ja: ダンシング・ベイビー }
original: ~            # native-script name when it is neither English nor Japanese; omit otherwise
year: 1996             # the year it became a meme (started spreading), not the year of the source material
month: 10              # omit when no source gives it
countries: [US]        # where it took off, first country first: that is the one it is ranked under. ISO alpha-2, or INT
platform: Email        # where it first spread: 4chan, Usenet, 2channel, TikTok... A new name also goes into src/lib/platforms.ts
kind: video            # image video phrase text-art copypasta dance pose challenge character sound format event
labels: [tech]         # what it is about: 1 to 3 from LABELS in scripts/validate.mjs, strongest first
summary:               # what it is, 1-2 plain sentences. Someone who never saw it must get it
  en: ...
  ja: ...
origin:                # where it came from and how it spread, 2-3 sentences, with dates and names
  en: ...
  ja: ...
usage:                 # how people used it: when would you post this, and what does it mean. 1-2 sentences
  en: ...
  ja: ...
sample: |              # only for phrases, short copypasta and text art: the text itself, in the original language
  ...
note: { en: ..., ja: ... }   # only when needed: disputed origin, later political use, harm to a real person
media:                 # every entry needs one
  - type: commons      # freely licensed file on Wikimedia Commons
    file: "File:Example.jpg"
    alt: { en: ..., ja: ... }
  - type: youtube      # the original upload, the rights holder, or a news outlet's report. Never a re-upload
    id: abcdefghijk
    channel: Exact channel name
    alt: { en: ..., ja: ... }
sources:               # 2 or more that you opened and that support the date and origin
  - { title: ..., url: "https://..." }
```

## What gets in

A meme needs at least two of these, and a source that shows it:

- It spread across several countries or several platforms.
- Major news media or researchers covered it as a phenomenon.
- People still quote it, or it produced lasting offshoots.

One entry per idea: variants go into the entry of the meme they came from. When unsure, leave it out.

## Rules

- Write only what an opened source says. If sources disagree on the year, take the best documented one and say so in `note`.
- At least one source should be something other than a wiki or Know Your Meme: news, a paper, an archive, the creator.
- Every meme has a picture. Take the first that exists: the original on Commons or its owner's YouTube channel; a video about it from a news outlet or broadcaster on YouTube; a Commons picture of the person, place or thing behind it. For the last two, the alt text says what is shown and how it relates. Anything else is somebody's copyright, so link to it as a source instead.
- Quote no more than a line or two of song lyrics or other copyrighted text.
- Japanese is written as Japanese, not translated word for word. Use the name people in Japan use.
- Leave out sexual or gore shock content, hate content, and memes whose whole point is mocking a private person or a child. If someone became a meme against their will but has since spoken about it publicly, include it with a `note`, and use only the name they use in public.
