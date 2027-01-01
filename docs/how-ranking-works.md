# How the yearly ranking works

Each meme is ranked in the year it took off. Four things are scored from 0 to 5 in `data/scores.yaml`, each judged from the sources in the meme's own file.

| Field | 0 | 3 | 5 |
| --- | --- | --- | --- |
| `reach` | one community | several countries or platforms | most of the connected world |
| `press` | no coverage | national news | news worldwide, or research about it |
| `lasting` | gone within weeks | recognised years later | still used today |
| `offshoots` | none | many remixes | started a genre, or changed language, law or business |

The total, out of 20, sets the order. Ties go to the higher `reach`, then `lasting`, then the earlier month. For a meme less than a year old, `lasting` is at most 3, because nobody can know yet.

`data/order.yaml` overrides the computed order for a year when the maintainer disagrees with it. The site marks those years.

The scores are a judgement, not a measurement. They favour memes that left sources we could open, so memes from closed apps and smaller languages are probably ranked too low.
