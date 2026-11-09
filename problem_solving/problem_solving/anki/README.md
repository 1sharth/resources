# Anki deck for the Deductive Problem Solver

`deductive_problem_solver.tsv` holds about 1,800 cards generated from the guide:

| Tag | Source |
|---|---|
| `quiz` | Every quiz question, with the answer and explanation |
| `think` | Every "pause and think" question |
| `false-friend` | Every "looks like it fits, but doesn't" block |
| `vocabulary` | Every term on "The engineer's vocabulary" page |
| `unknown-unknown` | Every unknown-unknown card |

Each card is also tagged with its chapter (`dps dsa-graphs`, …).

## Import

1. Anki → File → Import → choose the `.tsv` file.
2. The header lines set tab separators, HTML and the tags column automatically. Map field 1 to Front and field 2 to Back if Anki asks.
3. Create one deck, then use filtered decks by tag (for example `tag:false-friend`) to study one kind at a time.

Suggested start: 20 new cards a day, `false-friend` and `vocabulary` first.

## Regenerate after editing the guide

```bash
cd ../book && python3 -I tools/build_anki.py
```
Re-importing updates cards whose front text is unchanged; cards with changed fronts arrive as new cards.
