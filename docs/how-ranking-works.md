# How the rankings work

There are three rankings, all from the same score:

- **By year**: memes that took off that year, from 1990 on. Before 1990 there is at most a meme or two per year, so those share one ranking.
- **By country**: memes that took off in that country. A meme that took off in two countries counts in both. Memes with no clear home (`INT`) are only in the other two.
- **Overall**: every year and every country.

## The score

Five things are scored from 0 to 5 in `data/scores.yaml`. The weights add up to 100.

| Field | Weight | 0 | 1 | 2 | 3 | 4 | 5 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `spread`: how far it travelled | 30 | one community | one platform | one country, several platforms | several countries | most regions of the world | nearly everywhere people are online |
| `lasting`: how long people kept using it | 25 | days | weeks | months | 1 to 3 years | 4 to 9 years | 10 years or more |
| `known`: how far it got outside the internet | 20 | not at all | trade or niche press | national news | TV, ads or politicians used it | news in many countries | people who are never online know it |
| `offshoots`: what it gave birth to | 15 | nothing | a few variants | many remixes | its own format or sub-genre | other famous memes came from it | it changed a language, a law or a business |
| `joinable`: whether ordinary people did it themselves | 10 | only watched | shared as is | captioned or quoted | remade by many | remade by millions | anyone could do it, with no tools |

Score = the sum of (points ÷ 5 × weight). Equal scores share a place.

## Rules for scoring

- Score from the sources in the meme's file, not from how funny it is.
- `because` says in one sentence, in both languages, what decided the score.
- `lasting` counts only time that has already passed, so a new meme starts low and can climb. Scores are reviewed every year.
- Two people or agents score separately. Where they differ by 2 or more on a field, they go back to the sources and settle it.
- The same bar applies to every country. A meme known by everyone in one country gets `spread: 2`, however big that country is.

`data/order.yaml` lets the maintainer overrule the order for a year. The site marks those years.

The scores are a judgement, not a measurement. Memes from closed apps and smaller languages leave fewer sources we can open, so they are probably ranked too low.
